// src/types/superAdminSupport.types.ts
export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type SupportPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SupportThreadMessage {
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'ADMIN' | 'SUPER_ADMIN';
    message: string;
    createdAt: string;
}

export interface SuperAdminSupportTicketItem {
    id: string;
    ticketNumber: string;
    category: string;
    priority: SupportPriority;
    subject: string;
    description: string;
    status: SupportTicketStatus;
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

export interface SuperAdminSupportTicketDetails extends SuperAdminSupportTicketItem {
    messages: SupportThreadMessage[];
}

export interface ReplySuperAdminSupportPayload {
    ticketId: string;
    message: string;
    status?: SupportTicketStatus;
}