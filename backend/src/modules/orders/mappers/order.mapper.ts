import { Order } from "../entities/order.entity.js";

export interface IOrder {
    id: number;
    name: string;
    submissionDate: string;
    cost: number;
    price: number;
    supplier: string;
    code: string;
    updatedCode: boolean;
    client: string;
    urlOrder: string;
    deliveredOn: string | null;
    createdAt: Date;
}

export function toOrder(o: Order): IOrder {
    return {
        id: o.id,
        name: o.name,
        submissionDate: o.submissionDate,
        cost: o.cost,
        price: o.price,
        supplier: o.supplier,
        code: o.code,
        updatedCode: o.updatedCode,
        client: o.client,
        urlOrder: o.urlOrder,
        deliveredOn: o.deliveredOn,
        createdAt: o.createdAt
    }
}