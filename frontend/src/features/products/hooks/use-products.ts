import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getProducts } from '../services/product.service';

export function useProducts(pagination: { pageIndex: number, pageSize: number, query?: string }) {
    return useQuery({
        queryKey: ['products', pagination.pageIndex, pagination.pageSize, pagination.query],
        queryFn: ({ signal }) => getProducts({
            page: pagination.pageIndex,
            limit: pagination.pageSize,
            query: pagination.query
        }, signal),
        placeholderData: keepPreviousData,
    });
}