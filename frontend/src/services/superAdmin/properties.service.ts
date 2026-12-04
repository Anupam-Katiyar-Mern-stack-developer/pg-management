// src/services/superAdmin/properties.service.ts
import { api } from '../api';
import type {
    ImposePgPenaltyPayload,
    PgPenaltyItem,
    SuperAdminPropertyFullDetails,
    SuperAdminPropertyListItem,
    TogglePgBlockPayload,
    UpdatePgPenaltyStatusPayload,
} from '../../types/superAdminProperties.types';

export const fetchAllSuperAdminPropertiesApi = async (params?: {
    search?: string;
    status?: string;
}): Promise<SuperAdminPropertyListItem[]> => {
    const queryParams: Record<string, string> = {};
    if (params?.search?.trim()) queryParams.search = params.search.trim();
    if (params?.status && params.status !== 'ALL') queryParams.status = params.status;

    const { data } = await api.get<{
        count: number;
        properties: SuperAdminPropertyListItem[];
    }>('/super-admin/properties', { params: queryParams });

    return data.properties;
};

export const fetchSuperAdminPropertyDetailsApi = async (
    propertyId: string
): Promise<SuperAdminPropertyFullDetails> => {
    const { data } = await api.get<{ property: SuperAdminPropertyFullDetails }>(
        `/super-admin/properties/${propertyId}`
    );
    return data.property;
};

export const toggleSuperAdminPgBlockApi = async (
    payload: TogglePgBlockPayload
): Promise<{
    message: string;
    property: {
        id: string;
        name: string;
        isActive: boolean;
        isBlocked: boolean;
        blockReason: string | null;
        blockedAt: string | null;
    };
}> => {
    const { data } = await api.patch(
        `/super-admin/properties/${payload.propertyId}/block`,
        {
            isBlocked: payload.isBlocked,
            reason: payload.reason,
        }
    );
    return data;
};

export const imposeSuperAdminPgPenaltyApi = async (
    payload: ImposePgPenaltyPayload
): Promise<{ message: string; penalty: PgPenaltyItem }> => {
    const { data } = await api.post<{ message: string; penalty: PgPenaltyItem }>(
        `/super-admin/properties/${payload.propertyId}/penalties`,
        {
            amount: payload.amount,
            reason: payload.reason,
            dueDate: payload.dueDate,
        }
    );
    return data;
};

export const updateSuperAdminPgPenaltyStatusApi = async (
    payload: UpdatePgPenaltyStatusPayload
): Promise<{ message: string; penalty: PgPenaltyItem }> => {
    const { data } = await api.patch<{ message: string; penalty: PgPenaltyItem }>(
        `/super-admin/properties/${payload.propertyId}/penalties/${payload.penaltyId}`,
        { status: payload.status }
    );
    return data;
};