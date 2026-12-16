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

export interface OrdersResponse {
    data: IOrder[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }
}