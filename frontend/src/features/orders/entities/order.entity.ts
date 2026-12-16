import z from "zod";

export const order = z.object({
  id: z.number(),
  product: z.number(),
  submissionDate: z.string(),
  deliveredOn: z.string().nullable(),
  code: z.string(),
  client: z.string(),
  order: z.string(),
  updatedCode: z.boolean(),
  status: z.string(),
  supplier: z.string(),
  cost: z.number(),
  price: z.number(),
  comission: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Order = z.infer<typeof order>;