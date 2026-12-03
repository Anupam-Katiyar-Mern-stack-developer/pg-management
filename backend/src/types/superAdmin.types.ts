// src/types/superAdmin.types.ts
import type { AdminPermissions, ApprovalStatus } from './auth.types.js';

export interface PgAdminListItem {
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

export interface RejectAdminBody {
    reason?: string;
}

export type AdminStatusAction = 'SUSPEND' | 'ACTIVATE';

export interface ToggleAdminStatusBody {
    action: AdminStatusAction;
}

export interface UpdateAdminPermissionsBody {
    allowed_pg_count?: number;
    can_use_invoicing?: boolean;
    can_use_ticketing?: boolean;
    can_use_online_payment?: boolean;
}