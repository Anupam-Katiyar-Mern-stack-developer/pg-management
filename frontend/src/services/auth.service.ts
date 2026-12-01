// src/services/auth.service.ts
import { api } from './api';
import type { AdminPermissions } from '../components/layout';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'TENANT';

export interface AuthUser {
    id: string;
    loginId?: string | null;
    name: string;
    email: string;
    phone?: string | null;
    role: UserRole;
    permissions?: AdminPermissions;
}

export interface AuthResponse {
    message: string;
    token: string;
    user: AuthUser;
}

export interface RegisterAdminPayload {
    name: string;
    email: string;
    phone: string;
    pgName: string;
    city: string;
    password: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export const registerAdminApi = async (
    payload: RegisterAdminPayload
): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/register-admin', {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        password: payload.password,
    });
    return data;
};

export const loginApi = async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/login', payload);
    return data;
};