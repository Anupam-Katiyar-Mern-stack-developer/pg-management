// src/services/admin.service.ts
// Real API connect karne par uncomment kar lena:
// import { api } from './api';

export interface TenantDocument {
    id: string;
    docType: 'AADHAAR' | 'PAN' | 'VOTER_ID' | 'OTHER';
    fileName: string;
    fileUrl: string;
    fileType: string; 
    documents?: TenantDocument[];// image/png, application/pdf, etc.
}
export interface AdminRoomItem {
    id: string;
    roomNumber: string;
    sharingType: 'Single' | 'Double' | 'Triple';
    totalBeds: number;
    vacantBeds: number;
    monthlyRent: number;
    depositAmount: number;
}

export interface AdminPGItem {
    id: string;
    name: string;
    locality: string;
    city: string;
    gender: 'Boys' | 'Girls' | 'Co-living';
    startingRent: number;
    totalRooms: number;
    vacantBeds: number;
    isApproved: boolean;
    imageUrl?: string;
    rooms: AdminRoomItem[];
}

export interface AdminTenantItem {
    id: string;
    loginId: string;
    name: string;
    email: string;
    phone: string;
    pgName: string;
    roomNumber: string;
    bedLabel: string;
    monthlyRent: number;
    moveInDate: string;
    idProofName: string;
}

export interface AdminToSuperTicket {
    id: string;
    category: 'LOGIN_ISSUE' | 'TENANT_CREATION' | 'BILLING' | 'OTHER';
    subject: string;
    message: string;
    status: 'OPEN' | 'RESOLVED';
    createdAt: string;
    replyNote?: string;
}

export interface AdminDashboardData {
    properties: AdminPGItem[];
    tenants: AdminTenantItem[];
    supportTickets: AdminToSuperTicket[];
}

const MOCK_ADMIN_DATA: AdminDashboardData = {
    properties: [
        {
            id: 'pg-1',
            name: 'Elevate Co-Living & PG',
            locality: 'Sector 62',
            city: 'Noida',
            gender: 'Co-living',
            startingRent: 8500,
            totalRooms: 2,
            vacantBeds: 3,
            isApproved: true,
            imageUrl:
                'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
            rooms: [
                {
                    id: 'rm-101',
                    roomNumber: '101',
                    sharingType: 'Double',
                    totalBeds: 2,
                    vacantBeds: 1,
                    monthlyRent: 8500,
                    depositAmount: 8500,
                },
                {
                    id: 'rm-204',
                    roomNumber: '204',
                    sharingType: 'Triple',
                    totalBeds: 3,
                    vacantBeds: 2,
                    monthlyRent: 7000,
                    depositAmount: 7000,
                },
            ],
        },
    ],
    tenants: [
        {
            id: 'ten-1',
            loginId: 'SF-TEN-1042',
            name: 'Rahul Sharma',
            email: 'rahul@gmail.com',
            phone: '9876543210',
            pgName: 'Elevate Co-Living & PG',
            roomNumber: '204',
            bedLabel: 'Bed A',
            monthlyRent: 8500,
            moveInDate: '2026-09-14',
            idProofName: 'aadhaar_rahul.pdf',
        },
        {
            id: 'ten-2',
            loginId: 'SF-TEN-1049',
            name: 'Aman Gupta',
            email: 'aman.g@gmail.com',
            phone: '9811223344',
            pgName: 'Elevate Co-Living & PG',
            roomNumber: '102',
            bedLabel: 'Bed B',
            monthlyRent: 7500,
            moveInDate: '2026-10-05',
            idProofName: 'pan_aman.jpg',
        },
    ],
    supportTickets: [
        {
            id: 'SUP-301',
            category: 'TENANT_CREATION',
            subject: 'Welcome email delayed for new tenant',
            message: 'Onboarded Aman Gupta today, please check mail trigger.',
            status: 'OPEN',
            createdAt: '2026-11-28',
        },
    ],
};

export const fetchAdminDashboardApi = async (): Promise<AdminDashboardData> => {
    return new Promise((resolve) => {
        setTimeout(() => resolve(MOCK_ADMIN_DATA), 250);
    });
};