// src/types/publicSearch.types.ts
export type SearchSortOption =
    | 'VACANT_BEDS'
    | 'PRICE_LOW'
    | 'PRICE_HIGH'
    | 'NEWEST';

export interface PublicSearchQueryParams {
    q?: string;
    city?: string;
    pgType?: string;
    sharingType?: string;
    minBudget?: number;
    maxBudget?: number;
    amenities?: string[];
    sortBy?: SearchSortOption;
    page?: number;
    limit?: number;
}

export interface SearchHostelCardItem {
    id: string;
    name: string;
    pgType: string | null;
    city: string | null;
    locality: string | null;
    address: string | null;
    description: string | null;
    rating: number;
    reviewCount: number;
    amenities: string[];
    images: string[];
    sharingTypes: string[];
    vacantRoomsCount: number;
    totalVacantBeds: number;
    startingRent: number;
    maxRent: number;
    owner: {
        name: string;
        phone: string;
    };
}

export interface SearchPaginationMeta {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export interface PublicSearchResponse {
    results: SearchHostelCardItem[];
    pagination: SearchPaginationMeta;
    facets: {
        cities: string[];
        pgTypes: string[];
    };
    appliedFilters: {
        q: string;
        city: string;
        pgType: string;
        sharingType: string;
        minBudget: number | null;
        maxBudget: number | null;
        amenities: string[];
        sortBy: SearchSortOption;
    };
}