import z from "zod";

export const payment = z.object({
    description: z.string(),
    category: z.enum(['ferramenta', 'entrada']),
    value: z.number(),
    maturity: z.string().nullable(),
    recurrence: z.enum(['unico', 'anual', 'diario', 'semanal']),
    paid: z.boolean(),
    obs: z.string().nullable(),
});

export type Payment = z.infer<typeof payment>;