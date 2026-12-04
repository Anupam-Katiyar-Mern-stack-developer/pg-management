// src/types/superAdminProperties.types.ts
export type PgGenderType = 'BOYS' | 'GIRLS' | 'CO_ED';
export type RoomSharingType = 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'DORMITORY';
export type ComplaintStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type PenaltyStatus = 'UNPAID' | 'PAID' | 'WAIVED';

export interface PgOwnerAdminInfo {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    approvalStatus: string;
}

export interface SuperAdminPropertyListItem {
    id: string;
    name: string;
    pgType: PgGenderType;
    city: string;
    locality: string | null;
    coverImage: string | null;
    isActive: boolean;
    isBlocked: boolean;
    blockReason: string | null;
    totalRooms: number;
    totalBeds: number;
    occupiedBeds: number;
    totalComplaints: number;
    openComplaints: number;
    totalPenaltiesCount: number;
    unpaidPenaltyAmount: number;
    createdAt: string;
    ownerAdmin: PgOwnerAdminInfo;
}

export interface PropertyRoomSummary {
    id: string;
    roomNumber: string;
    floorNumber: number;
    roomType: RoomSharingType;
    rentAmount: number;
    securityDeposit: number;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    isAvailable: boolean;
}

export interface PgComplaintItem {
    id: string;
    reporterName: string;
    reporterEmail: string | null;
    category: string;
    subject: string;
    description: string | null;
    status: ComplaintStatus;
    createdAt: string;
}

export interface PgPenaltyItem {
    id: string;
    propertyId: string;
    amount: number;
    reason: string;
    status: PenaltyStatus;
    dueDate: string | null;
    paidAt: string | null;
    createdAt: string;
}

export interface SuperAdminPropertyFullDetails {
    id: string;
    name: string;
    pgType: PgGenderType;
    city: string;
    locality: string | null;
    address: string | null;
    description: string | null;
    amenities: string[];
    images: string[];
    isActive: boolean;
    isBlocked: boolean;
    blockReason: string | null;
    blockedAt: string | null;
    createdAt: string;
    ownerAdmin: PgOwnerAdminInfo;
    occupancySummary: {
        totalRooms: number;
        totalBeds: number;
        occupiedBeds: number;
        availableBeds: number;
    };
    rooms: PropertyRoomSummary[];
    complaintsSummary: {
        totalComplaints: number;
        openComplaints: number;
        resolvedComplaints: number;
        complaints: PgComplaintItem[];
    };
    penaltiesSummary: {
        totalPenaltiesCount: number;
        totalPenaltyAmount: number;
        unpaidPenaltyAmount: number;
        penalties: PgPenaltyItem[];
    };
}

export interface TogglePgBlockPayload {
    propertyId: string;
    isBlocked: boolean;
    reason?: string;
}

export interface ImposePgPenaltyPayload {
    propertyId: string;
    amount: number;
    reason: string;
    dueDate?: string;
}

export interface UpdatePgPenaltyStatusPayload {
    propertyId: string;
    penaltyId: string;
    status: PenaltyStatus;
}