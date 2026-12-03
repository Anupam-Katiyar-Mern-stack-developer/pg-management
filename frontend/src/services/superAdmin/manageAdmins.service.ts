// src/services/superAdmin/manageAdmins.service.ts
import { api } from '../api';
import type {
    AdminPermissions,
    AdminStatusAction,
    PgAdminItem,
    UpdateAdminPermissionsPayload,
} from '../../types/superAdmin.types';

export const fetchAllPgAdminsApi = async (status?: string): Promise<PgAdminItem[]> => {
    const params = status && status !== 'ALL' ? { status } : undefined;
    const { data } = await api.get<{ count: number; admins: PgAdminItem[] }>(
        '/super-admin/admins',
        { params }
    );
    return data.admins;
};

export const approvePgAdminApi = async (
    adminId: string
): Promise<{ message: string; adminId: string }> => {
    const { data } = await api.patch<{ message: string }>(
        `/super-admin/admins/${adminId}/approve`
    );
    return { message: data.message, adminId };
};

export const rejectPgAdminApi = async (
    adminId: string,
    reason?: string
): Promise<{ message: string; adminId: string }> => {
    const { data } = await api.patch<{ message: string }>(
        `/super-admin/admins/${adminId}/reject`,
        { reason }
    );
    return { message: data.message, adminId };
};

export const togglePgAdminStatusApi = async (
    adminId: string,
    action: AdminStatusAction
): Promise<{ message: string; adminId: string; action: AdminStatusAction }> => {
    const { data } = await api.patch<{ message: string }>(
        `/super-admin/admins/${adminId}/status`,
        { action }
    );
    return { message: data.message, adminId, action };
};

export const updatePgAdminPermissionsApi = async (
    adminId: string,
    permissions: UpdateAdminPermissionsPayload
): Promise<{ message: string; adminId: string; permissions: AdminPermissions }> => {
    const { data } = await api.patch<{
        message: string;
        adminId: string;
        permissions: AdminPermissions;
    }>(`/super-admin/admins/${adminId}/permissions`, permissions);
    return data;
};