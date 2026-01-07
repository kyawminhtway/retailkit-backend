import type { AccessToken, Prisma, RefreshToken } from "../../../generated/prisma/client";

export type Tokens = {
    accessToken: AccessToken,
    refreshToken: RefreshToken
};

export const AppUserGet = {
    omit: { password: true },
} satisfies Prisma.AppUserDefaultArgs;

export type AppUserData = Prisma.AppUserGetPayload<typeof AppUserGet>;
