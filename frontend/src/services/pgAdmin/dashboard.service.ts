// src/services/pgAdmin/dashboard.service.ts
import { api } from '../api';
import type { PgAdminDashboardData } from '../../types/pgAdminDashboard.types';

export const fetchPgAdminDashboardApi =
    async (): Promise<PgAdminDashboardData> => {
        const { data } = await api.get<{
            success: boolean;
            dashboard: PgAdminDashboardData;
        }>('/pg-admin/dashboard');

        return data.dashboard;
    };