import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getOrders } from '../services/orders.service';

export function useOrders(pagination: { pageIndex: number, pageSize: number, query?: string }) {
    return useQuery({
        queryKey: ['orders', pagination.pageIndex, pagination.pageSize, pagination.query],
        queryFn: ({ signal }) => getOrders({
            page: pagination.pageIndex,
            limit: pagination.pageSize,
            query: pagination.query
        }, signal),
        placeholderData: keepPreviousData,
    });
}