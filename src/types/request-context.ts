import type { Prisma } from "../../generated/prisma/client"
import type { AppUserData } from "../modules/app-user/types"

export type RequestContext = {
    user?: AppUserData,
    tx: Prisma.TransactionClient,
}