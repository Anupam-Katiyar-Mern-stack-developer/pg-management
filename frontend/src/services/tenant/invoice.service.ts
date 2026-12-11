// src/services/tenant/invoice.service.ts
import { api } from '../api';
import type {
    GetTenantInvoicesFilters,
    TenantInvoiceItem,
    TenantInvoicesSummary,
} from '../../types/tenantInvoice.types';

// 1. Fetch All Invoices of Logged-in Tenant (with optional status & billingMonth filters)
export const fetchTenantInvoicesApi = async (
    filters?: GetTenantInvoicesFilters
): Promise<{
    summary: TenantInvoicesSummary;
    invoices: TenantInvoiceItem[];
}> => {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== 'ALL') {
        params.append('status', filters.status);
    }
    if (filters?.billingMonth) {
        params.append('billingMonth', filters.billingMonth);
    }

    const queryString = params.toString();
    const url = queryString
        ? `/tenant/invoices?${queryString}`
        : '/tenant/invoices';

    const { data } = await api.get<{
        success: boolean;
        summary: TenantInvoicesSummary;
        invoices: TenantInvoiceItem[];
    }>(url);

    return {
        summary: data.summary,
        invoices: data.invoices,
    };
};

// 2. Fetch Single Invoice Receipt / Detailed Breakup
export const fetchTenantInvoiceByIdApi = async (
    invoiceId: string
): Promise<TenantInvoiceItem> => {
    const { data } = await api.get<{
        success: boolean;
        invoice: TenantInvoiceItem;
    }>(`/tenant/invoices/${invoiceId}`);

    return data.invoice;
};