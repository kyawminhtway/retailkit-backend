import type { Prisma } from "../../generated/prisma/client";

declare global {
    namespace Express {
        export interface Request {
            transaction: Prisma.TransactionClient
        }
    }
}
