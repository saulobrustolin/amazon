import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getNotifications } from "../services/notification.service";

export function useNotifications(pagination: { pageIndex: number, pageSize: number }) {
    return useQuery({
        queryKey: ['notifications', pagination.pageIndex, pagination.pageSize],
        queryFn: ({ signal }) => getNotifications({
            page: pagination.pageIndex,
            limit: pagination.pageSize
        }, signal),
        placeholderData: keepPreviousData,
    });
}