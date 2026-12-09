// src/services/superAdmin/profile.service.ts
import { api } from '../api';
import type {
    ChangeSuperAdminPasswordPayload,
    SuperAdminProfileData,
    UpdateSuperAdminProfilePayload,
} from '../../types/superAdminProfile.types';

// 1. Fetch Super Admin Own Profile
export const fetchSuperAdminProfileApi =
    async (): Promise<SuperAdminProfileData> => {
        const { data } = await api.get<{
            success: boolean;
            profile: SuperAdminProfileData;
        }>('/super-admin/profile');

        return data.profile;
    };

// 2. Update Super Admin Own Profile (Name / Email / Phone)
export const updateSuperAdminProfileApi = async (
    payload: UpdateSuperAdminProfilePayload
): Promise<{
    success: boolean;
    message: string;
    profile: SuperAdminProfileData;
}> => {
    const { data } = await api.patch<{
        success: boolean;
        message: string;
        profile: SuperAdminProfileData;
    }>('/super-admin/profile', payload);

    return data;
};

// 3. Reset / Change Own Password
export const changeSuperAdminPasswordApi = async (
    payload: ChangeSuperAdminPasswordPayload
): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.patch<{
        success: boolean;
        message: string;
    }>('/super-admin/profile/change-password', payload);

    return data;
};