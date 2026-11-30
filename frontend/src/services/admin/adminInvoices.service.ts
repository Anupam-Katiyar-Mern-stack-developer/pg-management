// src/services/admin/adminInvoices.service.ts
// Real API connect hone par uncomment kar lena:
// import { api } from '../api';

export type InvoiceStatus = 'PAID' | 'PENDING' | 'OVERDUE';
export type PaymentMode = 'UPI' | 'CASH' | 'ONLINE';

export interface AdminInvoiceItem {
    id: string;
    tenantName: string;
    tenantLoginId: string;
    pgName: string;
    roomBed: string;
    billingMonth: string;
    amount: number;
    dueDate: string;
    status: InvoiceStatus;
    paymentMode?: PaymentMode;
    paidAt?: string;
}

const MOCK_ADMIN_INVOICES: AdminInvoiceItem[] = [
    {
        id: 'INV-2026-1101',
        tenantName: 'Rahul Sharma',
        tenantLoginId: 'SF-TEN-1042',
        pgName: 'Elevate Co-Living & PG',
        roomBed: 'Room 204 • Bed A',
        billingMonth: 'November 2026',
        amount: 8500,
        dueDate: '2026-11-14',
        status: 'PENDING',
    },
    {
        id: 'INV-2026-1102',
        tenantName: 'Aman Gupta',
        tenantLoginId: 'SF-TEN-1049',
        pgName: 'Elevate Co-Living & PG',
        roomBed: 'Room 102 • Bed B',
        billingMonth: 'November 2026',
        amount: 7500,
        dueDate: '2026-11-05',
        status: 'OVERDUE',
    },
    {
        id: 'INV-2026-1001',
        tenantName: 'Rahul Sharma',
        tenantLoginId: 'SF-TEN-1042',
        pgName: 'Elevate Co-Living & PG',
        roomBed: 'Room 204 • Bed A',
        billingMonth: 'October 2026',
        amount: 8500,
        dueDate: '2026-10-14',
        status: 'PAID',
        paymentMode: 'UPI',
        paidAt: '2026-10-13',
    },
];

export const fetchAdminInvoicesApi = async (): Promise<AdminInvoiceItem[]> => {
    // Real API:
    // const { data } = await api.get<{ invoices: AdminInvoiceItem[] }>('/invoices');
    // return data.invoices;

    return new Promise((resolve) => {
        setTimeout(() => resolve(MOCK_ADMIN_INVOICES), 250);
    });
};