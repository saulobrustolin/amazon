import { api } from '@/lib/api';
import type { OrdersResponse } from '../types/order.type';

interface GetOrdersParams {
    page: number;
    limit: number;
    query?: string;
}

export async function getOrders({
    page,
    limit,
    query
}: GetOrdersParams, signal?: AbortSignal): Promise<OrdersResponse> {
    const response = await api.get<OrdersResponse>('/orders', {
        params: {
            page,
            limit,
            query
        },
        signal
    });

    return response.data;
}