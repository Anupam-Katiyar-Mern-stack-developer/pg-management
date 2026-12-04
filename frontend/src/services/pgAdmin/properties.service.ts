// src/services/pgAdmin/properties.service.ts
import { api } from '../api';
import type {
    CreatePgPropertyFormPayload,
    CreatePgRoomFormPayload,
    PgPropertyWithRooms,
    PgRoomItem,
    UpdatePgPropertyFormPayload,
    UpdatePgRoomFormPayload,
} from '../../types/pgAdminProperty.types';

const MULTIPART_CONFIG = {
    headers: { 'Content-Type': 'multipart/form-data' },
};

export const fetchMyPgPropertiesApi = async (): Promise<{
    allowedPgCount: number;
    properties: PgPropertyWithRooms[];
}> => {
    const { data } = await api.get<{
        allowedPgCount: number;
        properties: PgPropertyWithRooms[];
    }>('/pg-admin/properties');
    return data;
};

export const createPgPropertyApi = async (
    payload: CreatePgPropertyFormPayload
): Promise<{ message: string; property: Omit<PgPropertyWithRooms, 'rooms' | 'totalRooms' | 'totalBeds' | 'occupiedBeds' | 'availableBeds'> }> => {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('pgType', payload.pgType);
    formData.append('city', payload.city);
    if (payload.locality) formData.append('locality', payload.locality);
    formData.append('address', payload.address);
    if (payload.description) formData.append('description', payload.description);
    formData.append('amenities', JSON.stringify(payload.amenities));

    for (const file of payload.images) {
        formData.append('images', file);
    }

    const { data } = await api.post('/pg-admin/properties', formData, MULTIPART_CONFIG);
    return data;
};

export const updatePgPropertyApi = async (
    payload: UpdatePgPropertyFormPayload
): Promise<{ message: string; property: Omit<PgPropertyWithRooms, 'rooms' | 'totalRooms' | 'totalBeds' | 'occupiedBeds' | 'availableBeds'> }> => {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('pgType', payload.pgType);
    formData.append('city', payload.city);
    formData.append('locality', payload.locality ?? '');
    formData.append('address', payload.address);
    formData.append('description', payload.description ?? '');
    formData.append('amenities', JSON.stringify(payload.amenities));
    formData.append('retainedImages', JSON.stringify(payload.retainedImages));
    formData.append('isActive', String(payload.isActive));

    for (const file of payload.newImages) {
        formData.append('images', file);
    }

    const { data } = await api.patch(
        `/pg-admin/properties/${payload.propertyId}`,
        formData,
        MULTIPART_CONFIG
    );
    return data;
};

export const deletePgPropertyApi = async (
    propertyId: string
): Promise<{ message: string; propertyId: string }> => {
    const { data } = await api.delete<{ message: string; propertyId: string }>(
        `/pg-admin/properties/${propertyId}`
    );
    return data;
};

export const createPgRoomApi = async (
    payload: CreatePgRoomFormPayload
): Promise<{ message: string; room: PgRoomItem }> => {
    const formData = new FormData();
    formData.append('roomNumber', payload.roomNumber);
    formData.append('floorNumber', String(payload.floorNumber));
    formData.append('roomType', payload.roomType);
    formData.append('rentAmount', String(payload.rentAmount));
    formData.append('securityDeposit', String(payload.securityDeposit));
    formData.append('totalBeds', String(payload.totalBeds));
    formData.append('amenities', JSON.stringify(payload.amenities));

    for (const file of payload.images) {
        formData.append('images', file);
    }

    const { data } = await api.post<{ message: string; room: PgRoomItem }>(
        `/pg-admin/properties/${payload.propertyId}/rooms`,
        formData,
        MULTIPART_CONFIG
    );
    return data;
};

export const updatePgRoomApi = async (
    payload: UpdatePgRoomFormPayload
): Promise<{ message: string; room: PgRoomItem }> => {
    const formData = new FormData();
    formData.append('roomNumber', payload.roomNumber);
    formData.append('floorNumber', String(payload.floorNumber));
    formData.append('roomType', payload.roomType);
    formData.append('rentAmount', String(payload.rentAmount));
    formData.append('securityDeposit', String(payload.securityDeposit));
    formData.append('totalBeds', String(payload.totalBeds));
    formData.append('amenities', JSON.stringify(payload.amenities));
    formData.append('retainedImages', JSON.stringify(payload.retainedImages));
    formData.append('isAvailable', String(payload.isAvailable));

    for (const file of payload.newImages) {
        formData.append('images', file);
    }

    const { data } = await api.patch<{ message: string; room: PgRoomItem }>(
        `/pg-admin/properties/${payload.propertyId}/rooms/${payload.roomId}`,
        formData,
        MULTIPART_CONFIG
    );
    return data;
};

export const deletePgRoomApi = async (
    propertyId: string,
    roomId: string
): Promise<{ message: string; propertyId: string; roomId: string }> => {
    const { data } = await api.delete<{
        message: string;
        propertyId: string;
        roomId: string;
    }>(`/pg-admin/properties/${propertyId}/rooms/${roomId}`);
    return data;
};