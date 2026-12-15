// src/services/public/publicSearch.service.ts
import { api } from '../api';
import type {
    PublicSearchQueryParams,
    PublicSearchResponse,
} from '../../types/publicSearch.types';

export const searchPublicHostelsApi = async (
    params?: PublicSearchQueryParams
): Promise<PublicSearchResponse> => {
    const queryParams = new URLSearchParams();

    if (params?.q?.trim()) {
        queryParams.append('q', params.q.trim());
    }
    if (params?.city && params.city.toUpperCase() !== 'ALL') {
        queryParams.append('city', params.city.trim());
    }
    if (params?.pgType && params.pgType.toUpperCase() !== 'ALL') {
        queryParams.append('pgType', params.pgType.trim());
    }
    if (params?.sharingType && params.sharingType.toUpperCase() !== 'ALL') {
        queryParams.append('sharingType', params.sharingType.trim());
    }
    if (params?.minBudget && params.minBudget > 0) {
        queryParams.append('minBudget', String(params.minBudget));
    }
    if (params?.maxBudget && params.maxBudget > 0) {
        queryParams.append('maxBudget', String(params.maxBudget));
    }
    if (params?.amenities && params.amenities.length > 0) {
        queryParams.append('amenities', params.amenities.join(','));
    }
    if (params?.sortBy) {
        queryParams.append('sortBy', params.sortBy);
    }
    if (params?.page && params.page > 0) {
        queryParams.append('page', String(params.page));
    }
    if (params?.limit && params.limit > 0) {
        queryParams.append('limit', String(params.limit));
    }

    const queryString = queryParams.toString();
    const url = queryString
        ? `/public/search?${queryString}`
        : '/public/search';

    const { data } = await api.get<
        { success: boolean } & PublicSearchResponse
    >(url);

    return {
        results: data.results || [],
        pagination: data.pagination,
        facets: data.facets || { cities: [], pgTypes: ['BOYS', 'GIRLS', 'CO_LIVING'] },
        appliedFilters: data.appliedFilters,
    };
};