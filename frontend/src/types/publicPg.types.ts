// src/types/publicPg.types.ts
export interface PublicVacantRoomItem {
    id: string;
    roomNumber: string;
    floorNumber: number;
    roomType: string;
    rentAmount: number;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    images: string[];
}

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

export interface PublicHostelDetail extends PublicHostelItem {
    vacantRooms: PublicVacantRoomItem[];
}

export interface GetPublicHostelsFilters {
    search?: string;
    city?: string;
    pgType?: string;
    maxBudget?: number;
}