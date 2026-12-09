// src/services/pgAdmin/profile.service.ts
import { api } from '../api';
import type {
    AdminKycDocumentItem,
    ChangePgAdminPasswordPayload,
    PgAdminProfileData,
    ResolveTenantIssuePayload,
    TenantIssueItem,
    UpdatePgAdminProfilePayload,
    UploadAdminKycPayload,
} from '../../types/pgAdminProfile.types';

const MULTIPART_CONFIG = {
    headers: { 'Content-Type': 'multipart/form-data' },
};

// 1. Fetch PG Admin Profile + KYC Docs + Issue Stats
export const fetchPgAdminProfileApi = async (): Promise<PgAdminProfileData> => {
    const { data } = await api.get<{
        success: boolean;
        profile: PgAdminProfileData;
    }>('/pg-admin/profile');
    return data.profile;
};

// 2. Update Basic Profile (Name / Phone)
export const updatePgAdminProfileApi = async (
    payload: UpdatePgAdminProfilePayload
): Promise<{
    success: boolean;
    message: string;
    data: {
        id: string;
        loginId: string;
        name: string;
        email: string;
        phone: string;
    };
}> => {
    const { data } = await api.patch('/pg-admin/profile', payload);
    return data;
};

// 3. Change / Reset Password
export const changePgAdminPasswordApi = async (
    payload: ChangePgAdminPasswordPayload
): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.patch('/pg-admin/profile/change-password', payload);
    return data;
};

// 4. Upload KYC / ID Documents (Multer uploadMultipleImages -> 'images')
export const uploadPgAdminKycDocApi = async (
    payload: UploadAdminKycPayload
): Promise<{
    success: boolean;
    message: string;
    documents: AdminKycDocumentItem[];
}> => {
    const formData = new FormData();
    formData.append('docType', payload.docType);
    if (payload.docNumber?.trim()) {
        formData.append('docNumber', payload.docNumber.trim());
    }

    for (const file of payload.files) {
        formData.append('images', file);
    }

    const { data } = await api.post(
        '/pg-admin/profile/documents',
        formData,
        MULTIPART_CONFIG
    );
    return data;
};

// 5. Delete Pending / Rejected KYC Document
export const deletePgAdminKycDocApi = async (
    docId: string
): Promise<{
    success: boolean;
    message: string;
    data: { docId: string };
}> => {
    const { data } = await api.delete(`/pg-admin/profile/documents/${docId}`);
    return data;
};

// 6. Fetch Tenant Issues
export const fetchAdminTenantIssuesApi = async (
    status?: string
): Promise<TenantIssueItem[]> => {
    const query = status && status !== 'ALL' ? `?status=${status}` : '';
    const { data } = await api.get<{
        success: boolean;
        issues: TenantIssueItem[];
    }>(`/pg-admin/profile/issues${query}`);
    return data.issues;
};

// 7. Update / Resolve Tenant Issue
export const resolveTenantIssueApi = async (
    payload: ResolveTenantIssuePayload
): Promise<{
    success: boolean;
    message: string;
    data: {
        id: string;
        status: 'IN_PROGRESS' | 'RESOLVED';
        adminResolutionNote: string | null;
        resolvedAt: string | null;
    };
}> => {
    const { data } = await api.patch(
        `/pg-admin/profile/issues/${payload.issueId}/resolve`,
        {
            status: payload.status,
            resolutionNote: payload.resolutionNote,
        }
    );
    return data;
};