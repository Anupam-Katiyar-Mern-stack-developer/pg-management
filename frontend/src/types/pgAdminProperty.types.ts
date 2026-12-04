// src/types/pgAdminProperty.types.ts
export type PgGenderType = 'BOYS' | 'GIRLS' | 'CO_ED';
export type RoomSharingType = 'SINGLE' | 'DOUBLE' | 'TRIPLE' | 'DORMITORY';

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

export interface CreatePgPropertyFormPayload {
    name: string;
    pgType: PgGenderType;
    city: string;
    locality?: string;
    address: string;
    description?: string;
    amenities: string[];
    images: File[];
}

export interface UpdatePgPropertyFormPayload {
    propertyId: string;
    name: string;
    pgType: PgGenderType;
    city: string;
    locality?: string;
    address: string;
    description?: string;
    amenities: string[];
    retainedImages: string[];
    newImages: File[];
    isActive: boolean;
}

export interface CreatePgRoomFormPayload {
    propertyId: string;
    roomNumber: string;
    floorNumber: number;
    roomType: RoomSharingType;
    rentAmount: number;
    securityDeposit: number;
    totalBeds: number;
    amenities: string[];
    images: File[];
}

export interface UpdatePgRoomFormPayload {
    propertyId: string;
    roomId: string;
    roomNumber: string;
    floorNumber: number;
    roomType: RoomSharingType;
    rentAmount: number;
    securityDeposit: number;
    totalBeds: number;
    amenities: string[];
    retainedImages: string[];
    newImages: File[];
    isAvailable: boolean;
}