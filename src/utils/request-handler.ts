import { AsyncLocalStorage } from "async_hooks";
import type { NextFunction, Request, Response } from "express";
import { HttpException } from "../exceptions/http-exception";
import { InternalServerError } from "../exceptions/internal-server-error";
import { ErrorCode } from "../exceptions/error-codes";
import { ValidationError } from "../exceptions/validation-error";
import { ZodError } from "zod";
import { BadRequest } from "../exceptions/bad-request";
import { prisma } from "../db/client";
import { PrismaClientKnownRequestError, TransactionIsolationLevel } from "../../generated/prisma/internal/prismaNamespace";
import type { Prisma } from "../../generated/prisma/client";
import type { RequestContext } from "../types/request-context";
import { Unauthorized } from "../exceptions/unauthorized";

const context = new AsyncLocalStorage<RequestContext>();

export const getContext = () => {
    let ctx = context.getStore();
    if(!ctx) throw new Error('Missing context!');
    return ctx;
};

export const controllerWrapper = (callback: (req: Request, res: Response) => Promise<any>) =>
    async (req: Request, res: Response, next: NextFunction) => {
        try{
            await prisma.$transaction(async (transaction: Prisma.TransactionClient) => {
                let ctx: RequestContext = {
                    tx: transaction,
                };
                await context.run(ctx, async () => { 
                    await callback(req, res)    
                });
            }, 
            { isolationLevel: TransactionIsolationLevel.RepeatableRead });
        }catch(error: any){
            let exception: HttpException;
            if(
                error instanceof HttpException 
                || error instanceof ValidationError
                || error instanceof Unauthorized
            ){
                exception = error;
            }else if(error instanceof ZodError){
                exception = new BadRequest('Invalid request parameters!', ErrorCode.BAD_PARAMS, undefined)
            }
            else if(error instanceof PrismaClientKnownRequestError){
                exception = convertPrismaException(error);
            }
            else{
                exception = new InternalServerError(`Internal Server Error\n${error.message}`, ErrorCode.INTERNAL_SERVER_ERROR, error);
            }
            next(exception);
        }
    };

export const convertPrismaException = (err: PrismaClientKnownRequestError) => {
    var exception = undefined;
    if(err.code === 'P2002'){
        const fields = (err?.meta?.target as string[])?.join(',');
        exception = new ValidationError(`Record already exists.\nModel: ${err?.meta?.modelName}\nField: ${fields}`, ErrorCode.DB_UNIQUE_CONSTRAINT, err);
    }else{
        exception = new InternalServerError('Internal Server Error', ErrorCode.INTERNAL_SERVER_ERROR, err);
    }
    return exception;
};
