// src/services/pgAdmin/invoice.service.ts
import { api } from '../api';
import type {
    GenerateBulkInvoicesPayload,
    GenerateSingleInvoicePayload,
    MarkInvoicePaidPayload,
    PgAdminInvoicesSummary,
    RentInvoiceItem,
} from '../../types/pgAdminInvoice.types';

// 1. Fetch All Invoices with Optional Filters
export const fetchPgAdminInvoicesApi = async (filters?: {
    tenantId?: string;
    status?: string;
    billingMonth?: string;
}): Promise<{
    summary: PgAdminInvoicesSummary;
    invoices: RentInvoiceItem[];
}> => {
    const params = new URLSearchParams();
    if (filters?.tenantId) params.append('tenantId', filters.tenantId);
    if (filters?.status && filters.status !== 'ALL') {
        params.append('status', filters.status);
    }
    if (filters?.billingMonth) {
        params.append('billingMonth', filters.billingMonth);
    }

    const queryString = params.toString();
    const url = queryString
        ? `/pg-admin/invoices?${queryString}`
        : '/pg-admin/invoices';

    const { data } = await api.get<{
        success: boolean;
        summary: PgAdminInvoicesSummary;
        invoices: RentInvoiceItem[];
    }>(url);

    return {
        summary: data.summary,
        invoices: data.invoices,
    };
};

// 2. Generate Single Tenant Invoice (Rent + Bijli Bill)
export const generateSingleTenantInvoiceApi = async (
    payload: GenerateSingleInvoicePayload
): Promise<{
    success: boolean;
    message: string;
    invoice: RentInvoiceItem;
}> => {
    const { data } = await api.post<{
        success: boolean;
        message: string;
        invoice: RentInvoiceItem;
    }>('/pg-admin/invoices/generate', payload);

    return data;
};

// 3. Bulk Generate Monthly Invoices for All Active Tenants
export const generateBulkTenantInvoicesApi = async (
    payload: GenerateBulkInvoicesPayload
): Promise<{
    success: boolean;
    message: string;
    data: {
        createdCount: number;
        skippedCount: number;
        billingMonth: string;
    };
}> => {
    const { data } = await api.post<{
        success: boolean;
        message: string;
        data: {
            createdCount: number;
            skippedCount: number;
            billingMonth: string;
        };
    }>('/pg-admin/invoices/generate-bulk', payload);

    return data;
};

// 4. Mark Invoice Paid / Partial Paid
export const markInvoicePaidApi = async (
    payload: MarkInvoicePaidPayload
): Promise<{
    success: boolean;
    message: string;
    data: {
        id: string;
        amount: number;
        paidAmount: number;
        status: 'PAID' | 'PARTIAL';
        paymentMode: string;
        paidAt: string;
    };
}> => {
    const { data } = await api.patch(
        `/pg-admin/invoices/${payload.invoiceId}/mark-paid`,
        {
            paymentMode: payload.paymentMode,
            paidAmount: payload.paidAmount,
        }
    );

    return data;
};