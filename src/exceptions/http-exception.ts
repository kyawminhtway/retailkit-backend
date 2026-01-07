import type { ErrorCode } from "./error-codes";

export class HttpException extends Error{

    message: string;
    errorCode: ErrorCode;
    statusCode: number;
    errors: any
    
    constructor(message: string, errorCode: ErrorCode, statusCode: number, error: any){
        super(message);
        this.message = message;
        this.errorCode = errorCode;
        this.statusCode = statusCode;
        this.errors = error;
    }
}

