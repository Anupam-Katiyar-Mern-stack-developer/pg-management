// src/services/pgDetails.service.ts
// Real API connect hone par uncomment kar lena:
// import { api } from './api';

export interface PublicRoomItem {
    id: string;
    roomNumber: string;
    sharingType: 'Single' | 'Double' | 'Triple';
    totalBeds: number;
    vacantBeds: number;
    monthlyRent: number;
    depositAmount: number;
}

export interface PublicPGDetails {
    id: string;
    name: string;
    locality: string;
    city: string;
    address: string;
    gender: 'Boys' | 'Girls' | 'Co-living';
    rating: number;
    reviewCount: number;
    description: string;
    facilities: string[];
    houseRules: string[];
    images: string[];
    adminName: string;
    rooms: PublicRoomItem[];
}

export interface ContactAdminPayload {
    pgId: string;
    roomId?: string;
    preferredSharing: string;
    name: string;
    phone: string;
    email: string;
    visitDate: string;
    message: string;
}

const MOCK_PG_DETAILS: Record<string, PublicPGDetails> = {
    'elevate-co-living-noida': {
        id: 'elevate-co-living-noida',
        name: 'Elevate Co-Living & PG',
        locality: 'Sector 62',
        city: 'Noida',
        address: 'Plot 14, C-Block, Near Electronic City Metro, Sector 62, Noida',
        gender: 'Co-living',
        rating: 4.8,
        reviewCount: 64,
        description:
            'Modern, fully-furnished PG walking distance from IT parks and Sector 62 Metro. Includes high-speed WiFi, homely 3-time meals, daily housekeeping, and 24x7 power backup.',
        facilities: [
            'High-Speed WiFi',
            'AC Rooms',
            '3-Time Meals',
            'Power Backup',
            'CCTV Security',
            'Laundry',
            'RO Water',
            'Biometric Entry',
        ],
        houseRules: [
            'Valid Government ID proof mandatory at move-in',
            '1 month notice period before vacating',
            'No loud music after 10:30 PM',
            'Visitors allowed in common lounge only',
        ],
        images: [
            'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80',
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
        ],
        adminName: 'Rajesh Verma',
        rooms: [
            {
                id: 'rm-101',
                roomNumber: '101',
                sharingType: 'Single',
                totalBeds: 1,
                vacantBeds: 1,
                monthlyRent: 13500,
                depositAmount: 13500,
            },
            {
                id: 'rm-204',
                roomNumber: '204',
                sharingType: 'Double',
                totalBeds: 2,
                vacantBeds: 1,
                monthlyRent: 8500,
                depositAmount: 8500,
            },
            {
                id: 'rm-305',
                roomNumber: '305',
                sharingType: 'Triple',
                totalBeds: 3,
                vacantBeds: 2,
                monthlyRent: 7000,
                depositAmount: 7000,
            },
            // Ye full room hai — public UI mein automatically hide rahega
            {
                id: 'rm-306',
                roomNumber: '306',
                sharingType: 'Double',
                totalBeds: 2,
                vacantBeds: 0,
                monthlyRent: 8500,
                depositAmount: 8500,
            },
        ],
    },
};

export const fetchPGDetailsApi = async (pgId: string): Promise<PublicPGDetails> => {
    // Real API:
    // const { data } = await api.get<{ property: PublicPGDetails }>(`/public/properties/${pgId}`);
    // return data.property;

    return new Promise((resolve) => {
        setTimeout(() => {
            const found =
                MOCK_PG_DETAILS[pgId] || MOCK_PG_DETAILS['elevate-co-living-noida'];
            resolve({ ...found, id: pgId });
        }, 250);
    });
};

export const sendVisitRequestApi = async (
    payload: ContactAdminPayload
): Promise<{ message: string }> => {
    // Real API:
    // const { data } = await api.post<{ message: string }>('/public/leads', payload);
    // return data;

    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Lead sent to PG Admin:', payload);
            resolve({ message: 'Your request has been sent to the PG Admin!' });
        }, 350);
    });
};