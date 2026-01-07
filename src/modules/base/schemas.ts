import z from "zod";

export const RecordIDSchema = z.object({
    id: z.coerce.number(),
})