// src/types/pgAdminTenant.types.ts
export interface AdminTenantItem {
    id: string;
    userId: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    propertyId: string | null;
    pgName: string | null;
    roomId: string | null;
    roomNumber: string | null;
    bedLabel: string | null;
    aadharNumber: string | null;
    aadharDocUrl: string | null;
    permanentAddress: string | null;
    emergencyContact: string | null;
    monthlyRent: number;
    securityDeposit: number;
    joiningDate: string;
    isBlocked: boolean;
    isActive: boolean;
    status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
    createdAt: string;
}

export interface CreateTenantFormPayload {
    name: string;
    email: string;
    phone: string;
    propertyId?: string;
    roomId?: string;
    bedLabel?: string;
    aadharNumber?: string;
    permanentAddress?: string;
    emergencyContact?: string;
    monthlyRent: number;
    securityDeposit: number;
    joiningDate?: string;
    aadharImage?: File | null;
}

export interface CreatedTenantResponseData {
    user: {
        id: string;
        loginId: string;
        name: string;
        email: string;
        phone: string;
        role: string;
    };
    profile: {
        id: string;
        userId: string;
        adminId: string;
        propertyId: string | null;
        roomId: string | null;
        bedLabel: string | null;
        aadharNumber: string | null;
        aadharDocUrl: string | null;
        permanentAddress: string | null;
        emergencyContact: string | null;
        monthlyRent: number;
        securityDeposit: number;
        joiningDate: string;
        createdAt: string;
    };
}

export interface ToggleBlockTenantResult {
    tenantId: string;
    userId: string;
    isBlocked: boolean;
    isActive: boolean;
    status: 'ACTIVE' | 'BLOCKED';
}

export interface TenantPaymentRecord {
    id: string;
    amount: number;
    paymentType: string;
    paymentMode: string;
    status: string;
    paymentDate: string;
    remarks: string | null;
}

export interface TenantFullDetails {
    id: string;
    userId: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    isBlocked: boolean;
    isActive: boolean;
    approvalStatus: string;
    status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
    joiningDate: string;
    createdAt: string;
    aadharNumber: string | null;
    aadharDocUrl: string | null;
    permanentAddress: string | null;
    emergencyContact: string | null;
    bedLabel: string | null;
    property: {
        id: string;
        name: string;
        pgType: string | null;
        city: string | null;
        locality: string | null;
        address: string | null;
    } | null;
    room: {
        id: string;
        roomNumber: string;
        floorNumber: number;
        roomType: string;
        rentAmount: number;
        securityDeposit: number;
        totalBeds: number;
        occupiedBeds: number;
    } | null;
    financials: {
        monthlyRent: number;
        securityDeposit: number;
        totalRentPaid: number;
        totalSecurityPaid: number;
        payments: TenantPaymentRecord[];
    };
}