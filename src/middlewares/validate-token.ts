import type { NextFunction, Request, Response } from "express"
import { Unauthorized } from "../exceptions/unauthorized";
import { ErrorCode } from "../exceptions/error-codes";
import { prisma } from "../db/client";
import { DateTime } from "luxon";
import type { AccessToken } from "../../generated/prisma/client";
import type { NullableRecord } from "../types/nullable-record";
import { now } from "../utils/datetime";

export const validateToken = async (req: Request, res: Response, next: NextFunction) => {
    try{
        const authHeader = req.headers?.authorization;
        if(!authHeader)
            throw new Unauthorized('Access token is missing!', ErrorCode.UNAUTHORIZED);
        var token = authHeader.replace('Bearer ', '');
        if(!token)
            throw new Unauthorized('Access token is missing!', ErrorCode.UNAUTHORIZED);
        const accessToken: NullableRecord<AccessToken> = await prisma.accessToken.findFirst({ where: { value: token, user: { active: true } } });
        if(!accessToken)
            throw new Unauthorized('Invalid access token!', ErrorCode.UNAUTHORIZED);
        if(DateTime.fromJSDate(accessToken.expirationDate) < now())
            throw new Unauthorized('Token already expired!', ErrorCode.UNAUTHORIZED);
    }catch(error){
        next(error);
    }
    next();
}