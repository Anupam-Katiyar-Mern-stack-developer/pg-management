// src/services/tenant/dashboard.service.ts
import { api } from '../api';
import type { TenantDashboardData } from '../../types/tenantDashboard.types';

export const fetchTenantDashboardApi =
    async (): Promise<TenantDashboardData> => {
        const { data } = await api.get<{
            success: boolean;
            dashboard: TenantDashboardData;
        }>('/tenant/dashboard');

        return data.dashboard;
    };