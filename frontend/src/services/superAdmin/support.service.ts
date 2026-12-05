// src/services/superAdmin/support.service.ts
import { api } from '../api';
import type {
    ReplySuperAdminSupportPayload,
    SuperAdminSupportTicketDetails,
    SuperAdminSupportTicketItem,
    SupportTicketStatus,
} from '../../types/superAdminSupport.types';

export const fetchAllSuperAdminSupportTicketsApi = async (params?: {
    status?: string;
    search?: string;
}): Promise<SuperAdminSupportTicketItem[]> => {
    const queryParams: Record<string, string> = {};
    if (params?.status && params.status !== 'ALL') queryParams.status = params.status;
    if (params?.search?.trim()) queryParams.search = params.search.trim();

    const { data } = await api.get<{
        count: number;
        tickets: SuperAdminSupportTicketItem[];
    }>('/super-admin/support', { params: queryParams });

    return data.tickets;
};

export const fetchSuperAdminSupportDetailsApi = async (
    ticketId: string
): Promise<SuperAdminSupportTicketDetails> => {
    const { data } = await api.get<{ ticket: SuperAdminSupportTicketDetails }>(
        `/super-admin/support/${ticketId}`
    );
    return data.ticket;
};

export const replySuperAdminSupportTicketApi = async (
    payload: ReplySuperAdminSupportPayload
): Promise<{
    message: string;
    reply: {
        id: string;
        senderId: string;
        senderRole: 'SUPER_ADMIN';
        message: string;
        createdAt: string;
    };
}> => {
    const { data } = await api.post(`/super-admin/support/${payload.ticketId}/reply`, {
        message: payload.message,
        status: payload.status,
    });
    return data;
};

export const updateSuperAdminSupportStatusApi = async (
    ticketId: string,
    status: SupportTicketStatus
): Promise<{
    message: string;
    ticket: { id: string; status: SupportTicketStatus };
}> => {
    const { data } = await api.patch(`/super-admin/support/${ticketId}/status`, { status });
    return data;
};