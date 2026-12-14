// src/types/publicPg.types.ts
export interface PublicHostelItem {
    id: string;
    name: string;
    pgType: string | null;
    city: string | null;
    locality: string | null;
    address: string | null;
    description: string | null;
    amenities: string[];
    images: string[];
    vacantRoomsCount: number;
    totalVacantBeds: number;
    startingRent: number;
    maxRent: number;
    owner: {
        name: string;
        phone: string;
    };
}

export interface PublicPGRoomItem {
    id: string;
    roomNumber: string;
    floorNumber: number;
    sharingType: string;
    monthlyRent: number;
    depositAmount: number;
    totalBeds: number;
    occupiedBeds: number;
    vacantBeds: number;
    images: string[];
}

export interface PublicPGDetail {
    id: string;
    name: string;
    gender: string;
    city: string;
    locality: string;
    address: string;
    description: string;
    rating: number;
    reviewCount: number;
    images: string[];
    facilities: string[];
    houseRules: string[];
    adminName: string;
    adminPhone: string;
    rooms: PublicPGRoomItem[];
}

export interface CreateVisitRequestInput {
    pgId: number;
    roomId?: number;
    preferredSharing?: string;
    name: string;
    phone: string;
    email: string;
    visitDate: string;
    message: string;
}

export interface GetPublicHostelsFilters {
    search?: string;
    city?: string;
    pgType?: string;
    maxBudget?: number;
}