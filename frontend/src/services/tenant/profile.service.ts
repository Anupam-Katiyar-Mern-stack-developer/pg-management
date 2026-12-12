// src/services/tenant/profile.service.ts
import { api } from '../api';
import type {
    ChangeTenantPasswordPayload,
    TenantProfileData,
    TenantUploadedDocumentItem,
    UpdateTenantProfilePayload,
} from '../../types/tenantProfile.types';

const MULTIPART_CONFIG = {
    headers: { 'Content-Type': 'multipart/form-data' },
};

// 1. Fetch Logged-in Tenant Profile, Stay Details & Uploaded ID Documents
export const fetchTenantProfileApi = async (): Promise<TenantProfileData> => {
    const { data } = await api.get<{
        success: boolean;
        profile: TenantProfileData;
    }>('/tenant/profile');

    return data.profile;
};

// 2. Update Tenant Own Profile (Name / Email / Phone)
export const updateTenantProfileApi = async (
    payload: UpdateTenantProfilePayload
): Promise<{
    success: boolean;
    message: string;
    data: {
        userId: string;
        loginId: string;
        name: string;
        email: string;
        phone: string;
    };
}> => {
    const { data } = await api.patch('/tenant/profile', payload);
    return data;
};

// 3. Reset / Change Password
export const changeTenantPasswordApi = async (
    payload: ChangeTenantPasswordPayload
): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.patch('/tenant/profile/change-password', payload);
    return data;
};

// 4. Upload or Replace Tenant ID Document ('images' field for Multer)
export const uploadTenantDocumentApi = async (
    file: File
): Promise<{
    success: boolean;
    message: string;
    data: {
        aadharDocUrl: string;
        documents: TenantUploadedDocumentItem[];
    };
}> => {
    const formData = new FormData();
    formData.append('images', file);

    const { data } = await api.patch(
        '/tenant/profile/document',
        formData,
        MULTIPART_CONFIG
    );

    return data;
};