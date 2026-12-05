// src/services/pgAdmin/support.service.ts
import { api } from '../api';
import type {
    CreatePgAdminSupportPayload,
    PgAdminSupportTicketDetails,
    PgAdminSupportTicketItem,
} from '../../types/pgAdminSupport.types';

export const fetchMyPgAdminSupportTicketsApi = async (): Promise<
    PgAdminSupportTicketItem[]
> => {
    const { data } = await api.get<{
        count: number;
        tickets: PgAdminSupportTicketItem[];
    }>('/pg-admin/support');
    return data.tickets;
};

export const createPgAdminSupportTicketApi = async (
    payload: CreatePgAdminSupportPayload
): Promise<{ message: string; ticket: PgAdminSupportTicketItem }> => {
    const { data } = await api.post<{
        message: string;
        ticket: PgAdminSupportTicketItem;
    }>('/pg-admin/support', payload);
    return data;
};

export const fetchPgAdminSupportDetailsApi = async (
    ticketId: string
): Promise<PgAdminSupportTicketDetails> => {
    const { data } = await api.get<{ ticket: PgAdminSupportTicketDetails }>(
        `/pg-admin/support/${ticketId}`
    );
    return data.ticket;
};

export const replyPgAdminSupportTicketApi = async (
    ticketId: string,
    message: string
): Promise<{
    message: string;
    reply: {
        id: string;
        senderId: string;
        senderRole: 'ADMIN';
        message: string;
        createdAt: string;
    };
}> => {
    const { data } = await api.post(`/pg-admin/support/${ticketId}/reply`, { message });
    return data;
};