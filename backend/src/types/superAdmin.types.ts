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

// src/types/superAdminDashboard.types.ts
export interface SuperAdminDashboardStats {
    admins: {
        total: number;
        approved: number;
        pending: number;
        rejected: number;
        blocked: number;
    };
    properties: {
        totalProperties: number;
        activeProperties: number;
        totalRooms: number;
        totalBeds: number;
        occupiedBeds: number;
        availableBeds: number;
        occupancyRate: number; // Percentage (0-100)
    };
    tenants: {
        total: number;
        active: number;
        blocked: number;
    };
    financials: {
        expectedMonthlyRent: number;
        totalSecurityDeposit: number;
        totalCollectedRevenue: number;
    };
}

export interface PendingAdminItem {
    id: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    approvalStatus: string;
    createdAt: string;
}

export interface RecentPgAdminItem {
    id: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    approvalStatus: string;
    isActive: boolean;
    isBlocked: boolean;
    propertyCount: number;
    tenantCount: number;
    createdAt: string;
}

export interface RecentPropertyOverviewItem {
    id: string;
    name: string;
    pgType: string | null;
    city: string | null;
    locality: string | null;
    isActive: boolean;
    adminName: string;
    adminEmail: string;
    totalRooms: number;
    totalBeds: number;
    occupiedBeds: number;
    createdAt: string;
}

export interface RecentTenantOverviewItem {
    id: string;
    loginId: string;
    name: string;
    phone: string;
    pgName: string | null;
    roomNumber: string | null;
    monthlyRent: number;
    status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
    joiningDate: string;
}

export interface SuperAdminDashboardData {
    stats: SuperAdminDashboardStats;
    pendingAdmins: PendingAdminItem[];
    recentAdmins: RecentPgAdminItem[];
    recentProperties: RecentPropertyOverviewItem[];
    recentTenants: RecentTenantOverviewItem[];
}