// src/store/slices/public/search.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { searchPublicHostelsApi } from '../../../services/public/publicSearch.service';
import type {
    PublicSearchQueryParams,
    PublicSearchResponse,
    SearchHostelCardItem,
    SearchPaginationMeta,
} from '../../../types/publicSearch.types';

interface SearchState {
    results: SearchHostelCardItem[];
    pagination: SearchPaginationMeta;
    facets: {
        cities: string[];
        pgTypes: string[];
    };
    loading: boolean;
    error: string | null;
}

const initialPagination: SearchPaginationMeta = {
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    limit: 9,
    hasNextPage: false,
    hasPrevPage: false,
};

const initialState: SearchState = {
    results: [],
    pagination: initialPagination,
    facets: {
        cities: [],
        pgTypes: ['BOYS', 'GIRLS', 'CO_LIVING'],
    },
    loading: false,
    error: null,
};

export const searchPublicHostelsThunk = createAsyncThunk<
    PublicSearchResponse,
    PublicSearchQueryParams | undefined,
    { rejectValue: string }
>('publicSearch/fetch', async (params, { rejectWithValue }) => {
    try {
        return await searchPublicHostelsApi(params);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Hostels search karne me error aaya.'
        );
    }
});

const searchSlice = createSlice({
    name: 'search',
    initialState,
    reducers: {
        clearSearchError: (state) => {
            state.error = null;
        },
        resetSearchState: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(searchPublicHostelsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(searchPublicHostelsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.results = action.payload.results;
                state.pagination = action.payload.pagination;
                state.facets = action.payload.facets;
            })
            .addCase(searchPublicHostelsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Unable to search hostels.';
            });
    },
});

export const { clearSearchError, resetSearchState } = searchSlice.actions;
export default searchSlice.reducer;