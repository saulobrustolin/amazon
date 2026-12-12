import { api } from '@/lib/api';
import type { DashboardResponse } from '../types/dashboard.type';

export async function getDashboards(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>('/dashboard');

    return response.data;
}