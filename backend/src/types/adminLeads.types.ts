// src/types/adminLeads.types.ts
export type AdminLeadStatus =
    | 'PENDING'
    | 'CONTACTED'
    | 'VISITED'
    | 'CONVERTED'
    | 'CLOSED';

export interface AdminLeadItem {
    id: string;
    propertyId: string;
    pgName: string;
    pgCity: string | null;
    pgLocality: string | null;
    roomId: string | null;
    roomNumber: string | null;
    roomType: string | null;
    roomRent: number | null;
    preferredSharing: string | null;
    visitorName: string;
    visitorPhone: string;
    visitorEmail: string;
    visitDate: string;
    message: string;
    status: AdminLeadStatus;
    adminNotes: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface AdminLeadsSummary {
    total: number;
    pending: number;
    contacted: number;
    visited: number;
    converted: number;
    closed: number;
}

export interface GetAdminLeadsFilters {
    status?: string;
    propertyId?: string;
    search?: string;
    page?: number;
    limit?: number;
}

export interface GetAdminLeadsResponse {
    leads: AdminLeadItem[];
    summary: AdminLeadsSummary;
    properties: { id: string; name: string }[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        limit: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
}

export interface UpdateAdminLeadInput {
    status?: AdminLeadStatus;
    adminNotes?: string;
}