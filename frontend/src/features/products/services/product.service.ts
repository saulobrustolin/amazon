import { api } from '@/lib/api';
import type { ProductsResponse } from '../types/product.type';

interface GetProductsParams {
    page: number;
    limit: number;
    query?: string;
}

export async function getProducts({
    page,
    limit,
    query
}: GetProductsParams, signal?: AbortSignal): Promise<ProductsResponse> {
    const response = await api.get<ProductsResponse>('/products', {
        params: {
            page,
            limit,
            query
        },
        signal
    });

    return response.data;
}