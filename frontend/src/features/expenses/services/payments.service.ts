import { api } from "@/lib/api";
import type { PaymentsResponse } from "../types/payment.type";

interface GetPaymentsParams {
    page: number;
    limit: number;
    query?: string;
}

export async function getPayments({
    page,
    limit,
    query
}: GetPaymentsParams, signal?: AbortSignal): Promise<PaymentsResponse> {
    const response = await api.get<PaymentsResponse>('/payments', {
        params: {
            page,
            limit,
            query
        },
        signal
    });

    return response.data;
}