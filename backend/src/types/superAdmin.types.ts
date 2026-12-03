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