// src/types/superAdminProfile.types.ts
export interface SuperAdminProfileData {
    id: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
    approvalStatus: string;
    createdAt: string;
}

export interface UpdateSuperAdminProfileInput {
    name?: string;
    email?: string;
    phone?: string;
}

export interface ChangeSuperAdminPasswordInput {
    currentPassword: string;
    newPassword: string;
}