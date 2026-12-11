// src/services/tenant/support.service.ts
import { api } from '../api';
import type {
    CreateTenantSupportIssuePayload,
    TenantSupportIssueItem,
    TenantSupportPgAdminInfo,
    TenantSupportSummary,
} from '../../types/tenantSupport.types';

// 1. Fetch All Support Tickets & Summary for Logged-in Tenant
export const fetchTenantSupportIssuesApi = async (
    status?: string
): Promise<{
    summary: TenantSupportSummary;
    pgAdmin: TenantSupportPgAdminInfo | null;
    issues: TenantSupportIssueItem[];
}> => {
    const query = status && status !== 'ALL' ? `?status=${status}` : '';
    const { data } = await api.get<{
        success: boolean;
        summary: TenantSupportSummary;
        pgAdmin: TenantSupportPgAdminInfo | null;
        issues: TenantSupportIssueItem[];
    }>(`/tenant/support${query}`);

    return {
        summary: data.summary,
        pgAdmin: data.pgAdmin,
        issues: data.issues,
    };
};

// 2. Raise / Send New Support Message to PG Admin
export const createTenantSupportIssueApi = async (
    payload: CreateTenantSupportIssuePayload
): Promise<{
    success: boolean;
    message: string;
    issue: TenantSupportIssueItem;
}> => {
    const { data } = await api.post<{
        success: boolean;
        message: string;
        issue: TenantSupportIssueItem;
    }>('/tenant/support', payload);

    return data;
};

// 3. Cancel / Delete an OPEN Support Ticket
export const deleteTenantSupportIssueApi = async (
    issueId: string
): Promise<{
    success: boolean;
    message: string;
    data: { issueId: string };
}> => {
    const { data } = await api.delete<{
        success: boolean;
        message: string;
        data: { issueId: string };
    }>(`/tenant/support/${issueId}`);

    return data;
};