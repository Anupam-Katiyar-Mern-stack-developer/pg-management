// src/types/pgAdminInvoice.types.ts
export type RentInvoiceStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';

export interface RentInvoiceItem {
    id: string;
    invoiceNumber: string;
    tenantId: string;
    tenantName: string;
    tenantLoginId: string;
    tenantPhone: string;
    adminId: string;
    propertyId: string | null;
    pgName: string | null;
    roomNumber: string | null;
    bedLabel: string | null;
    billingMonth: string;
    rentAmount: number;
    electricityAmount: number;
    amount: number;
    paidAmount: number;
    dueAmount: number;
    status: RentInvoiceStatus;
    paymentMode: string | null;
    paidAt: string | null;
    dueDate: string | null;
    createdAt: string;
}

export interface PgAdminInvoicesSummary {
    totalInvoices: number;
    pendingCount: number;
    paidCount: number;
    totalBilledAmount: number;
    totalCollectedAmount: number;
    totalPendingAmount: number;
}

export interface GenerateSingleInvoicePayload {
    tenantId: number;
    billingMonth?: string;
    rentAmount?: number;
    electricityAmount?: number;
    dueDate?: string;
}

export interface GenerateBulkInvoicesPayload {
    billingMonth?: string;
    dueDate?: string;
}

export interface MarkInvoicePaidPayload {
    invoiceId: string;
    paymentMode?: string;
    paidAmount?: number;
}