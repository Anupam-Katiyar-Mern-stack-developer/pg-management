// src/services/pgAdmin/tenant.service.ts
import { api } from '../api';
import type {
    AdminTenantItem,
    CreateTenantFormPayload,
    CreatedTenantResponseData,
    TenantFullDetails,
    ToggleBlockTenantResult,
} from '../../types/pgAdminTenant.types';

const MULTIPART_CONFIG = {
    headers: { 'Content-Type': 'multipart/form-data' },
};

// 1. Fetch All Tenants
export const fetchMyTenantsApi = async (): Promise<AdminTenantItem[]> => {
    const { data } = await api.get<{
        success: boolean;
        tenants: AdminTenantItem[];
    }>('/pg-admin/tenants');
    return data.tenants;
};

// 2. Fetch Single Tenant Full Details
export const fetchTenantDetailsApi = async (
    tenantId: string
): Promise<TenantFullDetails> => {
    const { data } = await api.get<{
        success: boolean;
        tenant: TenantFullDetails;
    }>(`/pg-admin/tenants/${tenantId}`);
    return data.tenant;
};

// 3. Create Tenant (with ImageKit upload)
export const createTenantApi = async (
    payload: CreateTenantFormPayload
): Promise<{
    success: boolean;
    message: string;
    data: CreatedTenantResponseData;
}> => {
    const formData = new FormData();

    formData.append('name', payload.name);
    formData.append('email', payload.email);
    formData.append('phone', payload.phone);

    if (payload.propertyId) formData.append('propertyId', payload.propertyId);
    if (payload.roomId) formData.append('roomId', payload.roomId);
    if (payload.bedLabel) formData.append('bedLabel', payload.bedLabel);
    if (payload.aadharNumber) formData.append('aadharNumber', payload.aadharNumber);
    if (payload.permanentAddress) {
        formData.append('permanentAddress', payload.permanentAddress);
    }
    if (payload.emergencyContact) {
        formData.append('emergencyContact', payload.emergencyContact);
    }

    formData.append('monthlyRent', String(payload.monthlyRent));
    formData.append('securityDeposit', String(payload.securityDeposit));

    if (payload.joiningDate) formData.append('joiningDate', payload.joiningDate);

    if (payload.aadharImage) {
        formData.append('images', payload.aadharImage);
    }

    const { data } = await api.post<{
        success: boolean;
        message: string;
        data: CreatedTenantResponseData;
    }>('/pg-admin/tenants', formData, MULTIPART_CONFIG);

    return data;
};

// 4. Block / Unblock Tenant
export const toggleBlockTenantApi = async (
    tenantId: string,
    isBlocked?: boolean
): Promise<{
    success: boolean;
    message: string;
    data: ToggleBlockTenantResult;
}> => {
    const { data } = await api.patch<{
        success: boolean;
        message: string;
        data: ToggleBlockTenantResult;
    }>(
        `/pg-admin/tenants/${tenantId}/block`,
        typeof isBlocked === 'boolean' ? { isBlocked } : {}
    );
    return data;
};

// 5. Delete Tenant
export const deleteTenantApi = async (
    tenantId: string
): Promise<{
    success: boolean;
    message: string;
    data: { tenantId: string };
}> => {
    const { data } = await api.delete<{
        success: boolean;
        message: string;
        data: { tenantId: string };
    }>(`/pg-admin/tenants/${tenantId}`);
    return data;
};