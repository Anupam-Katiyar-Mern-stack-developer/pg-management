// src/types/tenantTickets.types.ts
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TicketMessageItem {
    id: string;
    senderId: string;
    senderName: string;
    senderRole: 'TENANT' | 'ADMIN';
    message: string;
    createdAt: string;
}

export interface TenantTicketItem {
    id: string;
    ticketNumber: string;
    category: string;
    priority: TicketPriority;
    subject: string;
    description: string;
    status: TicketStatus;
    createdAt: string;
    updatedAt: string;
    tenant: {
        id: string;
        loginId: string | null;
        name: string;
        email: string;
        phone: string | null;
    };
    stayInfo: {
        pgName: string | null;
        roomNumber: string | null;
        bedLabel: string | null;
    };
    messagesCount: number;
}

export interface TenantTicketDetails extends TenantTicketItem {
    messages: TicketMessageItem[];
}

export interface CreateTenantTicketBody {
    category?: string;
    priority?: TicketPriority;
    subject: string;
    description: string;
}