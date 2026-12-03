// src/services/superAdmin/tenants.service.ts
import { api } from '../api';
import type {
    SuperAdminTenantFullDetails,
    SuperAdminTenantListItem,
} from '../../types/superAdminTenants.types';

export const fetchAllSuperAdminTenantsApi = async (params?: {
    search?: string;
    status?: string;
}): Promise<SuperAdminTenantListItem[]> => {
    const queryParams: Record<string, string> = {};
    if (params?.search?.trim()) queryParams.search = params.search.trim();
    if (params?.status && params.status !== 'ALL') queryParams.status = params.status;

    const { data } = await api.get<{
        count: number;
        tenants: SuperAdminTenantListItem[];
    }>('/super-admin/tenants', { params: queryParams });

    return data.tenants;
};

export const fetchSuperAdminTenantDetailsApi = async (
    tenantId: string
): Promise<SuperAdminTenantFullDetails> => {
    const { data } = await api.get<{ tenant: SuperAdminTenantFullDetails }>(
        `/super-admin/tenants/${tenantId}`
    );
    return data.tenant;
};

export const toggleSuperAdminTenantBlockApi = async (
    tenantId: string,
    isBlocked: boolean
): Promise<{
    message: string;
    tenant: { id: string; name: string; email: string; isBlocked: boolean };
}> => {
    const { data } = await api.patch<{
        message: string;
        tenant: { id: string; name: string; email: string; isBlocked: boolean };
    }>(`/super-admin/tenants/${tenantId}/block`, { isBlocked });

    return data;
};