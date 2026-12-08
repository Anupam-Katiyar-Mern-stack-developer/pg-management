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
        occupancyRate: number;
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