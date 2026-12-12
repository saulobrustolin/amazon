import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getDashboards } from '../services/dashboard.service';

export function useDashboard() {
    return useQuery({
        queryKey: ['dashboard'],
        queryFn: () => getDashboards(),
        placeholderData: keepPreviousData,
    });
}