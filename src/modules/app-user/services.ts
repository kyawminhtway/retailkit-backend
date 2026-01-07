import bcrypt from 'bcrypt';
import { BaseService } from "../base/services";
import { getContext } from '../../utils/request-handler';
import type { SearchCondition } from "../../types/search-conditions";
import type { AppUserCreateInput, AppUserCreateManyInput, AppUserFindManyArgs, AppUserFindUniqueOrThrowArgs, AppUserUpdateInput, AppUserUpdateManyMutationInput, AppUserWhereInput } from "../../../generated/prisma/models";
import { type AppUserSearchModel } from './schemas';
import  { type AppUserData, AppUserGet, type Tokens } from './types';
import { ErrorCode } from '../../exceptions/error-codes';
import { v4 as uuidv4 } from 'uuid';
import { DateTime } from 'luxon';
import { now } from '../../utils/datetime';
import SYSTEM_CONSTANTS from '../../utils/constants';
import type { AccessToken, RefreshToken } from '../../../generated/prisma/client';
import type { NullableRecord } from '../../types/nullable-record';
import { Unauthorized } from '../../exceptions/unauthorized';


export class AppUserService extends BaseService<AppUserSearchModel, AppUserWhereInput>{

    async getRecordByID(ID: number): Promise<AppUserData>{
        const tx = getContext().tx;
        const args: AppUserFindUniqueOrThrowArgs = {
            where: { id: ID },
            ...AppUserGet
        };
        const record = await tx.appUser.findUniqueOrThrow(args);
        return record;
    }

    async getRecords(params: SearchCondition<AppUserSearchModel>[], offset: number=0, limit: number=0): Promise<AppUserData[]>{
        const tx = getContext().tx;
        let findManyArgs: AppUserFindManyArgs = { ...AppUserGet };
        if(limit > 0 && offset > 0){
            findManyArgs.skip = (offset - 1) * limit;
            findManyArgs.take = limit;
        }
        if(params.length > 0){
            findManyArgs.where = this.prismaWhereBuilder(params);
        }
        let records: AppUserData[] = await tx.appUser.findMany(findManyArgs);
        return records;
    }

    async createSingleRecord(values: AppUserCreateInput): Promise<AppUserData> {
        const tx = getContext().tx;
        values.password = await this.hashPassword(values.password);
        const record = await tx.appUser.create({
            data: values,
            ...AppUserGet
        });
        return record;
    };

    async updateSingleRecord(ID: number, values: AppUserUpdateInput): Promise<AppUserData> {
        const tx = getContext().tx;
        if(!!values.password){
            values.password = await this.hashPassword(values.password as string);
        }
        const record = await tx.appUser.update({
            data: values,
            where: { id: ID },
            ...AppUserGet
        });
        return record;
    }

    async deleteSingleRecord(ID: number): Promise<boolean> {
        const tx = getContext().tx;
        await tx.appUser.delete({ where: { id: ID } });
        return true;
    }

    async createMultipleRecords(values: AppUserCreateManyInput): Promise<AppUserData[]> {
        const tx = getContext().tx;
        const records = await tx.appUser.createManyAndReturn({
            data: values,
            ...AppUserGet
        });
        return records;
    }

    async updateMultipleRecords(IDs: number[], values: AppUserUpdateManyMutationInput): Promise<AppUserData[]> {
        const tx = getContext().tx;
        const records = await tx.appUser.updateManyAndReturn({
            data: values,
            where: { id: { in: IDs } },
            ...AppUserGet
        });
        return records;
    }

    async deleteMultipleRecords(IDs: number[]): Promise<boolean> {
        const tx = getContext().tx;
        await tx.appUser.deleteMany({ where: { id: { in: IDs } } });
        return true;
    }

    async hashPassword(password: string): Promise<string> {
        const saltRounds = 10;
        const hash = await bcrypt.hash(password, saltRounds);
        return hash;
    }

    async verifyPassword(password: string, hash: string): Promise<boolean> {
        const isValid = await bcrypt.compare(password, hash);
        return isValid;
    }

    async createTokens(userID: number): Promise<Tokens>{
        const tx = getContext().tx;
        const accessTokenExpirationDate = now().plus({ hours: SYSTEM_CONSTANTS.ACCESS_TOKEN_LIFE }).toISO();
        const refreshTokenExpirationDate = now().plus({ months: SYSTEM_CONSTANTS.REFRESH_TOKEN_LIFE }).toISO();
        const accessToken: AccessToken = await tx.accessToken.create({
            data: {
                expirationDate: accessTokenExpirationDate,
                value: uuidv4(),
                userID: userID,
            },
        });
        const refreshToken: RefreshToken = await tx.refreshToken.create({
            data: {
                expirationDate: refreshTokenExpirationDate,
                value: uuidv4(),
                userID: userID,
            },
        });
        return { accessToken, refreshToken }
    }

    async login(username: string, password: string) {
        const tx = getContext().tx;
        const user = await tx.appUser.findFirst({ where: { username }, select: { id: true, password: true, active: true } });
        if(!user?.active) 
            throw new Unauthorized('Invalid username or password!', ErrorCode.INVALID_CREDENTIAL);
        const isValidPassword = await this.verifyPassword(password, user.password);
        if(!isValidPassword) 
            throw new Unauthorized('Invalid username or password!', ErrorCode.INVALID_CREDENTIAL);
        const { accessToken, refreshToken } = await this.createTokens(user.id);
        return {
            userID: user.id,
            username: username,
            accessToken: accessToken.value,
            refreshToken: refreshToken.value,
        };
    }

    async refreshToken(userID: number, refreshToken: string){
        const tx = getContext().tx;
        const token: NullableRecord<RefreshToken> = await tx.refreshToken.findFirst({ where: { active: true, value: refreshToken, userID } });
        if(!token) 
            throw new Unauthorized('Invalid refresh token!', ErrorCode.UNAUTHORIZED);
        if(DateTime.fromJSDate(token.expirationDate) < now()) 
            throw new Unauthorized('Refresh token expired!', ErrorCode.UNAUTHORIZED);
        const { accessToken, refreshToken: newRefreshToken } = await this.createTokens(userID);
        await tx.refreshToken.update({ data: { active: false }, where: { id: token.id } });
        return {
            accessToken: accessToken.value,
            refreshToken: newRefreshToken.value,
        }
    }

}

export default new AppUserService();
