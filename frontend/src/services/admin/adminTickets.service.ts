// src/services/admin/adminTickets.service.ts
// Real API connect hone par uncomment kar lena:
// import { api } from '../api';

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AdminTenantTicketItem {
    id: string;
    tenantName: string;
    tenantLoginId: string;
    pgName: string;
    roomBed: string;
    category: string;
    title: string;
    description: string;
    priority: TicketPriority;
    status: TicketStatus;
    createdAt: string;
    resolutionNote?: string;
}

const MOCK_ADMIN_TICKETS: AdminTenantTicketItem[] = [
    {
        id: 'TKT-102',
        tenantName: 'Rahul Sharma',
        tenantLoginId: 'SF-TEN-1042',
        pgName: 'Elevate Co-Living & PG',
        roomBed: 'Room 204 • Bed A',
        category: 'WiFi / Internet',
        title: 'WiFi speed very slow on 2nd floor',
        description: 'Facing frequent disconnects during evening office calls since yesterday.',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        createdAt: '2026-11-28',
    },
    {
        id: 'TKT-105',
        tenantName: 'Aman Gupta',
        tenantLoginId: 'SF-TEN-1049',
        pgName: 'Elevate Co-Living & PG',
        roomBed: 'Room 102 • Bed B',
        category: 'AC / Electrical',
        title: 'Room AC remote not working',
        description: 'Changed batteries twice but AC is not responding to remote.',
        priority: 'MEDIUM',
        status: 'OPEN',
        createdAt: '2026-11-29',
    },
    {
        id: 'TKT-098',
        tenantName: 'Rahul Sharma',
        tenantLoginId: 'SF-TEN-1042',
        pgName: 'Elevate Co-Living & PG',
        roomBed: 'Room 204 • Bed A',
        category: 'Plumbing / Water',
        title: 'Bathroom tap leaking',
        description: 'Washbasin tap is dripping continuously.',
        priority: 'LOW',
        status: 'RESOLVED',
        createdAt: '2026-11-10',
        resolutionNote: 'Washer replaced by plumber on 11 Nov.',
    },
];

export const fetchAdminTicketsApi = async (): Promise<AdminTenantTicketItem[]> => {
    // Real API:
    // const { data } = await api.get<{ tickets: AdminTenantTicketItem[] }>('/tickets');
    // return data.tickets;

    return new Promise((resolve) => {
        setTimeout(() => resolve(MOCK_ADMIN_TICKETS), 250);
    });
};