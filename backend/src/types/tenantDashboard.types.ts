// src/types/tenantDashboard.types.ts
export interface TenantDashboardData {
    tenant: {
        profileId: string;
        userId: string;
        loginId: string;
        name: string;
        email: string;
        phone: string;
        joiningDate: string;
        status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
        hasKycDoc: boolean;
    };
    stay: {
        isAssigned: boolean;
        propertyId: string | null;
        pgName: string | null;
        pgType: string | null;
        city: string | null;
        locality: string | null;
        address: string | null;
        amenities: string[];
        roomId: string | null;
        roomNumber: string | null;
        floorNumber: number | null;
        roomType: string | null;
        bedLabel: string | null;
    };
    pgAdmin: {
        id: string;
        name: string;
        phone: string;
        email: string;
    } | null;
    financials: {
        monthlyRent: number;
        securityDeposit: number;
        totalPendingDue: number;
        pendingInvoicesCount: number;
        latestInvoice: {
            id: string;
            invoiceNumber: string;
            billingMonth: string;
            rentAmount: number;
            electricityAmount: number;
            amount: number;
            paidAmount: number;
            status: string;
            dueDate: string | null;
        } | null;
    };
    supportSummary: {
        openCount: number;
        inProgressCount: number;
        resolvedCount: number;
        recentIssues: Array<{
            id: string;
            title: string;
            category: string;
            priority: string;
            status: string;
            adminResolutionNote: string | null;
            createdAt: string;
        }>;
    };
}