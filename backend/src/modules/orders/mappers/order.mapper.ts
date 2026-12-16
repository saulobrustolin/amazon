import { Order } from "../entities/order.entity.js";

export interface IOrder {
    id: number;
    submissionDate: string;
    name: string;
    cost: number;
    price: number;
    comission: number;
    supplier: string;
    product: number;
    code: string;
    updatedCode: boolean;
    client: string;
    order: string;
    deliveredOn: string | null;
    createdAt: Date;
}

export function toOrder(o: Order): IOrder {
    return {
        id: o.id,
        submissionDate: o.submissionDate,
        name: o.product.name,
        cost: o.cost,
        product: o.product.id,
        price: o.price,
        supplier: o.supplier,
        code: o.code,
        updatedCode: o.updatedCode,
        client: o.client,
        order: o.order,
        deliveredOn: o.deliveredOn,
        createdAt: o.createdAt,
        comission: o.comission / 100,
    }
}