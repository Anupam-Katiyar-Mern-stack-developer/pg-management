// src/services/public/publicPg.service.ts
import { api } from '../api';
import type {
    GetPublicHostelsFilters,
    PublicHostelItem,
} from '../../types/publicPg.types';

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

export interface SendVisitRequestPayload {
    pgId: string;
    roomId?: string;
    preferredSharing: string;
    name: string;
    phone: string;
    email: string;
    visitDate: string;
    message: string;
}

export const fetchPublicHostelsApi = async (
    filters?: GetPublicHostelsFilters
): Promise<{
    cities: string[];
    hostels: PublicHostelItem[];
}> => {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.append('search', filters.search.trim());
    if (filters?.city && filters.city !== 'ALL') params.append('city', filters.city);
    if (filters?.pgType && filters.pgType !== 'ALL') {
        params.append('pgType', filters.pgType);
    }
    if (filters?.maxBudget && filters.maxBudget > 0) {
        params.append('maxBudget', String(filters.maxBudget));
    }

    const query = params.toString();
    const url = query ? `/public/hostels?${query}` : '/public/hostels';

    const { data } = await api.get<{
        success: boolean;
        cities: string[];
        hostels: PublicHostelItem[];
    }>(url);

    return {
        cities: data.cities || [],
        hostels: data.hostels || [],
    };
};

export const fetchPGDetailsByIdApi = async (
    pgId: string
): Promise<PublicPGDetail> => {
    const { data } = await api.get<{
        success: boolean;
        pg: PublicPGDetail;
    }>(`/public/hostels/${pgId}`);

    return data.pg;
};

export const sendPGVisitRequestApi = async (
    payload: SendVisitRequestPayload
): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.post<{ success: boolean; message: string }>(
        `/public/hostels/${payload.pgId}/visit-request`,
        payload
    );

    return data;
};