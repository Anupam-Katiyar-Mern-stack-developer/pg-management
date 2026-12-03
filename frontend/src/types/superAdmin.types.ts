// src/types/superAdmin.types.ts
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export type AdminStatusAction = 'SUSPEND' | 'ACTIVATE';

export interface AdminPermissions {
    allowed_pg_count: number;
    can_use_invoicing: boolean;
    can_use_ticketing: boolean;
    can_use_online_payment: boolean;
}

export interface PgAdminItem {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    isBlocked: boolean;
    approvalStatus: ApprovalStatus;
    createdAt: string;
    permissions: AdminPermissions;
}

export interface UpdateAdminPermissionsPayload {
    allowed_pg_count?: number;
    can_use_invoicing?: boolean;
    can_use_ticketing?: boolean;
    can_use_online_payment?: boolean;
}