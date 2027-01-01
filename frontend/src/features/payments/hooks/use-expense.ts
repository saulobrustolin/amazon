import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getPayments } from '../services/payments.service';

export function usePayments(pagination: { pageIndex: number, pageSize: number, query?: string }) {
    return useQuery({
        queryKey: ['payments', pagination.pageIndex, pagination.pageSize, pagination.query],
        queryFn: ({ signal }) => getPayments({
            page: pagination.pageIndex,
            limit: pagination.pageSize,
            query: pagination.query
        }, signal),
        placeholderData: keepPreviousData,
    });
}