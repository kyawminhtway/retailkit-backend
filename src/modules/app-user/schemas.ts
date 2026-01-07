import z from "zod";
import { Prisma } from '../../../generated/prisma/client';
import { getSearchConditionZodSchema } from "../../utils/generate-filter-schema";

export const LoginSchema = z.object({
    username: z.string(),
    password: z.string(),
});

export const RefreshTokenSchema = z.object({
    userID: z.number(),
    refreshToken: z.string(),
});

const AppUserSearchModel = {
    id: 'number',
    name: 'string',
    username: 'string',
    password: 'string',
    createdAt: 'Date',
    updatedAt: 'Date',
};

export type AppUserSearchModel = {
    id: number,
    name: string,
    username: string,
    password: string,
    createdAt: Date,
    updatedAt: Date,
}

export const AppUserSearchConditionSchema = getSearchConditionZodSchema(AppUserSearchModel);

export const AppUserSearchSchema = z.object({
    filter: AppUserSearchConditionSchema,
    offset: z.number().optional(),
    limit: z.number().optional(),
});

export const AppUserCreateInputSchema = z.object({
    name: z.string(),
    username: z.string(),
    password: z.string().min(8),
}) satisfies z.ZodType<Prisma.AppUserCreateInput>;

export const AppUserCreateSchema = z.object({
    data: AppUserCreateInputSchema,
});

export const AppUserUpdateSchema = z.object({
    data: AppUserCreateInputSchema.partial()
});

export const AppUserCreateManySchema = z.object({
    data: z.array(AppUserCreateInputSchema)
});

export const AppUserUpdateManySchema = z.object({
    ids: z.array(z.number()),
    data: AppUserCreateInputSchema.partial(),
});

export const AppUserDeleteManySchema = z.object({
    ids: z.array(z.number()),
});

