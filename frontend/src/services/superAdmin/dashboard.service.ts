// src/services/superAdmin/dashboard.service.ts
import { api } from '../api';
import type { SuperAdminDashboardData } from '../../types/superAdminDashboard.types';

export const fetchSuperAdminDashboardApi =
    async (): Promise<SuperAdminDashboardData> => {
        const { data } = await api.get<{
            success: boolean;
            dashboard: SuperAdminDashboardData;
        }>('/super-admin/dashboard/');

        return data.dashboard;
    };