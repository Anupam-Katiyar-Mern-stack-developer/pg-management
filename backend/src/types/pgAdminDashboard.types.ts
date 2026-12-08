// src/types/pgAdminDashboard.types.ts
export interface PgAdminDashboardStats {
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
        kycPending: number; // Jin tenants ka ID doc upload nahi hua hai
    };
    financials: {
        expectedMonthlyRent: number;
        totalSecurityDeposit: number;
        totalCollectedRevenue: number;
        currentMonthCollected: number;
    };
}

export interface PgPropertyBreakdownItem {
    id: string;
    name: string;
    pgType: string | null;
    city: string | null;
    locality: string | null;
    isActive: boolean;
    totalRooms: number;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    occupancyRate: number;
    expectedMonthlyRent: number;
}

export interface VacantRoomHighlightItem {
    id: string;
    propertyId: string;
    pgName: string;
    roomNumber: string;
    floorNumber: number;
    roomType: string;
    rentAmount: number;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
}

export interface PgAdminRecentTenantItem {
    id: string;
    loginId: string;
    name: string;
    phone: string;
    pgName: string | null;
    roomNumber: string | null;
    bedLabel: string | null;
    monthlyRent: number;
    hasKycDoc: boolean;
    status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
    joiningDate: string;
}

export interface PgAdminDashboardData {
    stats: PgAdminDashboardStats;
    propertyBreakdown: PgPropertyBreakdownItem[];
    vacantRooms: VacantRoomHighlightItem[];
    recentTenants: PgAdminRecentTenantItem[];
}