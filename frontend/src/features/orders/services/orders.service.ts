import { api } from '@/lib/api';
import type { OrdersResponse } from '../types/order.type';

interface GetOrdersParams {
    page: number;
    limit: number;
}

export async function getOrders({
    page,
    limit,
}: GetOrdersParams): Promise<OrdersResponse> {
    const response = await api.get<OrdersResponse>('/orders', {
        params: {
            page,
            limit,
        },
    });

    return response.data;
}