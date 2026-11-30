// src/services/admin/adminLeads.service.ts
// Real API connect hone par uncomment kar lena:
// import { api } from '../api';

export type LeadStatus = 'NEW' | 'CONTACTED' | 'VISIT_SCHEDULED' | 'CONVERTED' | 'REJECTED';

export interface AdminLeadItem {
    id: string;
    name: string;
    phone: string;
    email: string;
    pgId: string;
    pgName: string;
    preferredSharing: 'Single' | 'Double' | 'Triple';
    visitDate: string;
    message: string;
    status: LeadStatus;
    createdAt: string;
    adminNote?: string;
}

const MOCK_LEADS: AdminLeadItem[] = [
    {
        id: 'LD-101',
        name: 'Vikram Singh',
        phone: '9876543210',
        email: 'vikram.singh@gmail.com',
        pgId: 'pg-1',
        pgName: 'Elevate Co-Living & PG',
        preferredSharing: 'Double',
        visitDate: '2026-12-02',
        message: 'Hi, I am shifting to Noida Sector 62 for my new job. Looking for a Double Sharing AC room with meals. Can I visit around 5 PM?',
        status: 'NEW',
        createdAt: '2026-11-30',
    },
    {
        id: 'LD-102',
        name: 'Priya Verma',
        phone: '9811223344',
        email: 'priya.v@gmail.com',
        pgId: 'pg-1',
        pgName: 'Elevate Co-Living & PG',
        preferredSharing: 'Single',
        visitDate: '2026-12-01',
        message: 'Need a quiet single room with high-speed WiFi for WFH. Please confirm if any single bed is vacant from 5th Dec.',
        status: 'VISIT_SCHEDULED',
        createdAt: '2026-11-29',
        adminNote: 'Confirmed visit for 1st Dec at 11 AM.',
    },
    {
        id: 'LD-103',
        name: 'Rohan Mehta',
        phone: '9988776655',
        email: 'rohan.mehta@gmail.com',
        pgId: 'pg-1',
        pgName: 'Elevate Co-Living & PG',
        preferredSharing: 'Triple',
        visitDate: '2026-11-27',
        message: 'Looking for budget triple sharing bed near metro station. Ready to move in immediately.',
        status: 'CONVERTED',
        createdAt: '2026-11-26',
        adminNote: 'Visited and booked Room 204 Bed C.',
    },
];

export const fetchAdminLeadsApi = async (): Promise<AdminLeadItem[]> => {
    // Real API:
    // const { data } = await api.get<{ leads: AdminLeadItem[] }>('/leads');
    // return data.leads;

    return new Promise((resolve) => {
        setTimeout(() => resolve(MOCK_LEADS), 250);
    });
};

export const fetchAdminLeadByIdApi = async (leadId: string): Promise<AdminLeadItem | null> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const found = MOCK_LEADS.find((l) => l.id === leadId) ?? null;
            resolve(found);
        }, 200);
    });
};