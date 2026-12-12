import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getOrders } from '../services/orders.service';

export function useOrders(pagination: { pageIndex: number, pageSize: number }) {
    return useQuery({
        queryKey: ['orders', pagination.pageIndex, pagination.pageSize],
        queryFn: () => getOrders({
            page: pagination.pageIndex + 1,
            limit: pagination.pageSize
        }),
        placeholderData: keepPreviousData,
    });
}