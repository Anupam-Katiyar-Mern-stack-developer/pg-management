// src/types/pgAdminProperty.types.ts
export type PgGenderType = 'BOYS' | 'GIRLS' | 'CO_ED';
export type RoomSharingType = 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'DORMITORY';

export interface CreatePgPropertyInput {
    name: string;
    pgType: PgGenderType;
    city: string;
    locality?: string;
    address: string;
    description?: string;
    amenities: string[];
    images: string[];
}

export interface UpdatePgPropertyInput {
    name?: string;
    pgType?: PgGenderType;
    city?: string;
    locality?: string;
    address?: string;
    description?: string;
    amenities?: string[];
    retainedImages?: string[]; // Jo purani images user ne keep rakhi hain
    newImages?: string[];      // Jo nayi .webp images upload hui hain
    isActive?: boolean;
}

export interface CreatePgRoomInput {
    propertyId: number;
    roomNumber: string;
    floorNumber: number;
    roomType: RoomSharingType;
    rentAmount: number;
    securityDeposit: number;
    totalBeds: number;
    amenities: string[];
    images: string[];
}

export interface UpdatePgRoomInput {
    roomNumber?: string;
    floorNumber?: number;
    roomType?: RoomSharingType;
    rentAmount?: number;
    securityDeposit?: number;
    totalBeds?: number;
    amenities?: string[];
    retainedImages?: string[]; // Jo purani room images keep rakhi hain
    newImages?: string[];      // Jo nayi room .webp images upload hui hain
    isAvailable?: boolean;
}

export interface PgRoomItem {
    id: string;
    propertyId: string;
    roomNumber: string;
    floorNumber: number;
    roomType: RoomSharingType;
    rentAmount: number;
    securityDeposit: number;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    amenities: string[];
    images: string[];
    isAvailable: boolean;
    createdAt: string;
}

export interface PgPropertyWithRooms {
    id: string;
    adminId: string;
    name: string;
    pgType: PgGenderType;
    city: string;
    locality: string | null;
    address: string | null;
    description: string | null;
    amenities: string[];
    images: string[];
    isActive: boolean;
    totalRooms: number;
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    createdAt: string;
    rooms: PgRoomItem[];
}