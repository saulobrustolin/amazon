import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getExpenses } from '../services/payments.service';

export function useExpenses(pagination: { pageIndex: number, pageSize: number, query?: string }) {
    return useQuery({
        queryKey: ['expenses', pagination.pageIndex, pagination.pageSize, pagination.query],
        queryFn: () => getExpenses({
            page: pagination.pageIndex,
            limit: pagination.pageSize,
            query: pagination.query
        }),
        placeholderData: keepPreviousData,
    });
}