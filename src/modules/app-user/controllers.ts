import type { Request, Response } from "express";
import UserService, { type AppUserService } from './services';
import { AppUserCreateManySchema, AppUserCreateSchema, AppUserDeleteManySchema, AppUserSearchSchema, AppUserUpdateManySchema, AppUserUpdateSchema, LoginSchema, RefreshTokenSchema, type AppUserSearchModel } from "./schemas";
import type { SearchCondition } from "../../types/search-conditions";
import { successResponse } from "../../utils/response";
import { RecordIDSchema } from "../base/schemas";
import { BaseController } from "../base/controller";

export class AppUserController extends BaseController{
    
    private service: AppUserService;

    constructor(service: AppUserService){
        super();
        this.login = this.login.bind(this);
        this.refreshToken = this.refreshToken.bind(this);
        this.service = service;
    }

    async getRecordByID(req: Request, res: Response){
        const params = RecordIDSchema.parse(req.params);
        const record = await this.service.getRecordByID(params.id);
        return successResponse(res, record);
    }

    async getRecords(req: Request, res: Response){
        AppUserSearchSchema.parse(req.body);
        let filter: SearchCondition<AppUserSearchModel>[] = req.body.filter;
        const records = await this.service.getRecords(filter);
        return successResponse(res, records);
    }

    async createSingleRecord(req: Request, res: Response){
        AppUserCreateSchema.parse(req.body);
        const record = await this.service.createSingleRecord(req.body.data);
        return successResponse(res, record);
    }

    async updateSingleRecord(req: Request, res: Response){
        const params = RecordIDSchema.parse(req.params);
        AppUserUpdateSchema.parse(req.body);
        const record = await this.service.updateSingleRecord(params.id, req.body.data);
        return successResponse(res, record);
    }

    async deleteSingleRecord(req: Request, res: Response){
        const params = RecordIDSchema.parse(req.params);
        await this.service.deleteSingleRecord(params.id);
        return successResponse(res, true);
    }

    async createMultipleRecords(req: Request, res: Response){
        AppUserCreateManySchema.parse(req.body);
        const records = await this.service.createMultipleRecords(req.body.data);
        return successResponse(res, records);
    }

    async updateMultipleRecords(req: Request, res: Response){
        AppUserUpdateManySchema.parse(req.body);
        const records = await this.service.updateMultipleRecords(req.body.ids, req.body.data);
        return successResponse(res, records);
    }

    async deleteMultipleRecords(req: Request, res: Response){
        AppUserDeleteManySchema.parse(req.body);
        await this.service.deleteMultipleRecords(req.body.ids);
        return successResponse(res, true);
    }

    async login(req: Request, res: Response){
        LoginSchema.parse(req.body);
        const userInfo = await this.service.login(req.body.username, req.body.password);
        return successResponse(res, userInfo);
    }

    async refreshToken(req: Request, res: Response){
        RefreshTokenSchema.parse(req.body);
        const newTokens = await this.service.refreshToken(req.body.userID, req.body.refreshToken);
        return successResponse(res, newTokens);
    }
}

export default new AppUserController(UserService);
