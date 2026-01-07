import type { Request, Response, NextFunction } from "express";
import { HttpException } from "../exceptions/http-exception";
import { ValidationError } from "../exceptions/validation-error";
import { BadRequest } from "../exceptions/bad-request";
import { Forbidden } from "../exceptions/forbidden";
import { InternalServerError } from "../exceptions/internal-server-error";
import { Unauthorized } from "../exceptions/unauthorized";
import { NotFound } from "../exceptions/not-found";
import { ErrorCode } from "../exceptions/error-codes";
import { ZodError } from "zod";
import logger from "../utils/logger";

const globalErrorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
    if(
        err instanceof HttpException || 
        err instanceof ValidationError ||
        err instanceof BadRequest ||
        err instanceof Forbidden ||
        err instanceof Unauthorized ||
        err instanceof InternalServerError ||
        err instanceof NotFound
    ){
        logger.error(`${err.message}\n${err.stack}`);
        return res.status(err.statusCode).json({
            status: 'fail',
            message: err.message,
            data: {
                stack: err.stack,
                errorCode: err.errorCode
            }
        });
    }
    else if(err instanceof ZodError){
        logger.error(`${err.message}\n${err.stack}`);
        return res.status(ErrorCode.BAD_REQUEST).json({
            status: 'fail',
            message: err.message,
            data: {
                stack: err.stack,
                errorCode: ErrorCode.BAD_REQUEST
            }
        });
    }
    else{
        const message: string = err instanceof Error ? err.message : 'Internal Server Error';
        const stack = err instanceof Error ? err.stack : undefined;
        logger.error(`${message}\n${stack}`);
        return res.status(500).json({
            status: 'fail',
            message: message,
            data: {
                stack: stack,
                errorCode: ErrorCode.INTERNAL_SERVER_ERROR
            }
        });
    }
    
};

export default globalErrorHandler;
