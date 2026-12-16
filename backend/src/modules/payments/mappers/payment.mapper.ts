import { Category, Payment, Recurrence } from "../entities/payment.entity.js";

export interface IPayment {
    id: number;
    description: string;
    category: Category;
    value: number;
    maturity: string;
    recurrence: Recurrence;
    paid: boolean;
    obs: string;
    createdAt: Date;
}

export function toPayment(e: Payment): IPayment {
    return {
        id: e.id,
        description: e.description,
        category: e.category,
        value: e.value,
        maturity: e.maturity,
        recurrence: e.recurrence,
        paid: e.paid,
        obs: e.obs,
        createdAt: e.createdAt
    }
}