import type { ErrorCode } from "./error-codes";
import { HttpException } from "./http-exception";

export class InternalServerError extends HttpException {
    constructor(message: string, errorCode: ErrorCode, errors?: any){
        super(message, errorCode, 500, errors);
    }
}
