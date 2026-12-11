// src/types/tenantInvoice.types.ts
export type TenantRentInvoiceStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';

export interface TenantInvoiceItem {
    id: string;
    invoiceNumber: string;
    billingMonth: string;
    rentAmount: number;
    electricityAmount: number;
    amount: number;
    paidAmount: number;
    dueAmount: number;
    status: TenantRentInvoiceStatus;
    paymentMode: string | null;
    paidAt: string | null;
    dueDate: string | null;
    createdAt: string;
    stayInfo: {
        pgName: string | null;
        pgAddress: string | null;
        roomNumber: string | null;
        bedLabel: string | null;
    };
    pgAdmin: {
        name: string | null;
        phone: string | null;
        email: string | null;
    };
}

export interface TenantInvoicesSummary {
    totalInvoices: number;
    pendingCount: number;
    paidCount: number;
    totalBilledAmount: number;
    totalPaidAmount: number;
    totalDueAmount: number;
}

export interface GetTenantInvoicesFilters {
    status?: string;
    billingMonth?: string;
}