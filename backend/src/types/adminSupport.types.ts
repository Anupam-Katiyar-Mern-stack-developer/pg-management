// src/types/adminSupport.types.ts
export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type SupportPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SupportMessageItem {
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'ADMIN' | 'SUPER_ADMIN';
    message: string;
    createdAt: string;
}

export interface AdminSupportTicketItem {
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

export interface AdminSupportTicketDetails extends AdminSupportTicketItem {
    messages: SupportMessageItem[];
}

export interface CreateAdminSupportBody {
    category?: string;
    priority?: SupportPriority;
    subject: string;
    description: string;
}