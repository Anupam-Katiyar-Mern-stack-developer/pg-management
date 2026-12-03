// src/types/superAdminTenants.types.ts
export type InvoiceStatus = 'PAID' | 'PENDING' | 'OVERDUE';

export interface UploadedByAdminInfo {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
}

export interface SuperAdminTenantListItem {
    id: string;
    loginId: string | null;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    isBlocked: boolean;
    createdAt: string;
    pgName: string | null;
    roomNumber: string | null;
    bedLabel: string | null;
    totalPaidAmount: number;
    pendingAmount: number;
    uploadedByAdmin: UploadedByAdminInfo | null;
}

export interface TenantInvoiceItem {
    id: string;
    invoiceNumber: string;
    billingMonth: string;
    amount: number;
    paidAmount: number;
    status: InvoiceStatus;
    paymentMode: string | null;
    paidAt: string | null;
    dueDate: string | null;
}

export interface SuperAdminTenantFullDetails {
    id: string;
    loginId: string | null;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    isBlocked: boolean;
    createdAt: string;
    kyc: {
        aadharNumber: string | null;
        aadharDocUrl: string | null;
        permanentAddress: string | null;
        emergencyContact: string | null;
    };
    stayDetails: {
        pgId: string | null;
        pgName: string | null;
        pgCity: string | null;
        roomNumber: string | null;
        bedLabel: string | null;
        monthlyRent: number;
        securityDeposit: number;
        joiningDate: string | null;
    };
    uploadedByAdmin: UploadedByAdminInfo | null;
    billingSummary: {
        totalBilled: number;
        totalPaid: number;
        totalPending: number;
        invoices: TenantInvoiceItem[];
    };
}

export interface ToggleTenantBlockBody {
    isBlocked: boolean;
}