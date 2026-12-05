// src/types/pgAdminSupport.types.ts
export type AdminSupportStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type AdminSupportPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AdminSupportMessage {
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'ADMIN' | 'SUPER_ADMIN';
    message: string;
    createdAt: string;
}

export interface PgAdminSupportTicketItem {
    id: string;
    ticketNumber: string;
    category: string;
    priority: AdminSupportPriority;
    subject: string;
    description: string;
    status: AdminSupportStatus;
    createdAt: string;
    updatedAt: string;
    admin: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
    };
    messagesCount: number;
}

export interface PgAdminSupportTicketDetails extends PgAdminSupportTicketItem {
    messages: AdminSupportMessage[];
}

export interface CreatePgAdminSupportPayload {
    category: string;
    priority: AdminSupportPriority;
    subject: string;
    description: string;
}