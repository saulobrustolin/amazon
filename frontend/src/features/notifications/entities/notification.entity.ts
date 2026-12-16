import z from "zod";

export const notification = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    url: z.string(),
    read: z.boolean(),
    createdAt: z.string()
});

export type Notification = z.infer<typeof notification>;