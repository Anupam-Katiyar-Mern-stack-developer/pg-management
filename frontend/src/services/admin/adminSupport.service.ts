// src/services/admin/adminSupport.service.ts
// Real API connect hone par uncomment kar lena:
// import { api } from '../api';

export type AdminSupportCategory =
    | 'TENANT_CREATION'
    | 'LOGIN_ISSUE'
    | 'PERMISSION_REQUEST'
    | 'BILLING'
    | 'OTHER';

export type AdminSupportStatus = 'OPEN' | 'RESOLVED';

export interface AdminSupportTicketItem {
    id: string;
    category: AdminSupportCategory;
    subject: string;
    message: string;
    status: AdminSupportStatus;
    createdAt: string;
    replyNote?: string;
}

export interface CreateAdminSupportPayload {
    category: AdminSupportCategory;
    subject: string;
    message: string;
}

const MOCK_ADMIN_SUPPORT_TICKETS: AdminSupportTicketItem[] = [
    {
        id: 'SUP-301',
        category: 'TENANT_CREATION',
        subject: 'Welcome email delayed for new tenant',
        message: 'Onboarded tenant Aman Gupta today, but his login credentials email has not arrived yet.',
        status: 'OPEN',
        createdAt: '2026-11-29',
    },
    {
        id: 'SUP-295',
        category: 'PERMISSION_REQUEST',
        subject: 'Enable Online Payment & Invoicing module',
        message: 'Please unlock the online payment option for Elevate Co-Living & PG.',
        status: 'RESOLVED',
        createdAt: '2026-11-22',
        replyNote: 'Invoicing module enabled for your account. Online payment will be activated after KYC.',
    },
];

export const fetchAdminSupportTicketsApi = async (): Promise<AdminSupportTicketItem[]> => {
    // Real API:
    // const { data } = await api.get<{ tickets: AdminSupportTicketItem[] }>('/admin-support');
    // return data.tickets;

    return new Promise((resolve) => {
        setTimeout(() => resolve(MOCK_ADMIN_SUPPORT_TICKETS), 250);
    });
};

export const createAdminSupportTicketApi = async (
    payload: CreateAdminSupportPayload
): Promise<AdminSupportTicketItem> => {
    // Real API:
    // const { data } = await api.post<{ ticket: AdminSupportTicketItem }>('/admin-support', payload);
    // return data.ticket;

    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                id: `SUP-${Math.floor(310 + Math.random() * 680)}`,
                ...payload,
                status: 'OPEN',
                createdAt: new Date().toISOString().split('T')[0],
            });
        }, 300);
    });
};