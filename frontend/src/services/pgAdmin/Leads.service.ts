// src/services/admin/adminLeads.service.ts
import { api } from '../api';
import type {
    AdminLeadStatus,
    GetAdminLeadsFilters,
    GetAdminLeadsResponse,
} from '../../types/adminLeads.types';

export const fetchAdminLeadsApi = async (
    filters?: GetAdminLeadsFilters
): Promise<GetAdminLeadsResponse> => {
    const params = new URLSearchParams();

    if (filters?.status && filters.status !== 'ALL') {
        params.append('status', filters.status);
    }
    if (filters?.propertyId && filters.propertyId !== 'ALL') {
        params.append('propertyId', filters.propertyId);
    }
    if (filters?.search?.trim()) {
        params.append('search', filters.search.trim());
    }
    if (filters?.page && filters.page > 0) {
        params.append('page', String(filters.page));
    }
    if (filters?.limit && filters.limit > 0) {
        params.append('limit', String(filters.limit));
    }

    const query = params.toString();
    const url = query ? `/pg-admin/leads?${query}` : '/pg-admin/leads';

    const { data } = await api.get<{ success: boolean } & GetAdminLeadsResponse>(
        url
    );

    return {
        leads: data.leads || [],
        summary: data.summary,
        properties: data.properties || [],
        pagination: data.pagination,
    };
};

export const updateAdminLeadStatusApi = async (
    leadId: string,
    status: AdminLeadStatus
): Promise<{
    success: boolean;
    message: string;
    data: { id: string; status: AdminLeadStatus };
}> => {
    const { data } = await api.patch(`/pg-admin/leads/${leadId}`, { status });
    return data;
};

export const deleteAdminLeadApi = async (
    leadId: string
): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.delete(`/pg-admin/leads/${leadId}`);
    return data;
};