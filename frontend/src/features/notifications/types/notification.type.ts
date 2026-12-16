import type { Notification } from "../entities/notification.entity";

export interface NotificationsResponse {
    data: Notification[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }
}