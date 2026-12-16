import { api } from "@/lib/api";
import type { NotificationsResponse } from "../types/notification.type";

interface GetNotificationsParams {
    page: number;
    limit: number;
}

export async function getNotifications({
    page,
    limit
}: GetNotificationsParams, signal?: AbortSignal): Promise<NotificationsResponse> {
    const response = await api.get<NotificationsResponse>('/notifications', {
        params: {
            page,
            limit,
        },
        signal
    });

    return response.data;
}