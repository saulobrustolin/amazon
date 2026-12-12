import { Category, Expense, Recurrence } from "../entities/expense.entity.js";

export interface IExpense {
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

export function toExpense(e: Expense): IExpense {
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