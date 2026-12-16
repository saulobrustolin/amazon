import z from "zod";

export const product = z.object({
    id: z.number(),
    asin: z.string().max(10),
    name: z.string(),
    amazonUrl: z.string(),
    supplierUrl: z.string(),
    cost: z.number(),
    price: z.number(),
    comission: z.number(),
    isActive: z.boolean(),
    variation: z.string(),
    unit: z.number(),
    createdAt: z.string(),
    updatedAt: z.string(),
});

export type Product = z.infer<typeof product>;