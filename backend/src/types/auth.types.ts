// src/types/auth.types.ts
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'TENANT';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface AdminPermissions {
    allowed_pg_count: number;
    can_use_invoicing: boolean;
    can_use_ticketing: boolean;
    can_use_online_payment: boolean;
}

export interface DbUserRow {
    id: number;
    login_id: string | null;
    name: string;
    email: string;
    phone: string | null;
    password_hash: string;
    role: UserRole;
    is_active: boolean;
    is_blocked: boolean;
    approval_status: ApprovalStatus;
}

export interface RegisterAdminBody {
    name: string;
    email: string;
    phone: string;
    password: string;
}

export interface LoginBody {
    email: string;
    password: string;
}