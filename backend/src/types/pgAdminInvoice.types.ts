// src/types/pgAdminInvoice.types.ts
export type RentInvoiceStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';

export interface GenerateSingleInvoiceInput {
    tenantId: number;
    billingMonth?: string; // e.g. '2026-12' (Default: current month)
    rentAmount?: number; // Optional: auto-picked from tenant_profiles.monthly_rent
    electricityAmount?: number; // Bijli bill amount
    dueDate?: string; // YYYY-MM-DD (Default: +7 days)
}

export interface GenerateBulkInvoicesInput {
    billingMonth?: string;
    dueDate?: string;
}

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
    amount: number; // Total bill (rentAmount + electricityAmount)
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