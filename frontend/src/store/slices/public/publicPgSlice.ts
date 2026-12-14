// src/store/slices/public/publicPgSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    
    fetchPublicHostelsApi,
} from '../../../services/public/publicPg.service';
import type {
    GetPublicHostelsFilters,
    PublicHostelDetail,
    PublicHostelItem,
} from '../../../types/publicPg.types';

interface PublicPgState {
    hostels: PublicHostelItem[];
    cities: string[];
    selectedHostel: PublicHostelDetail | null;
    loading: boolean;
    detailsLoading: boolean;
    error: string | null;
}

const initialState: PublicPgState = {
    hostels: [],
    cities: [],
    selectedHostel: null,
    loading: false,
    detailsLoading: false,
    error: null,
};

export const fetchPublicHostelsThunk = createAsyncThunk<
    { cities: string[]; hostels: PublicHostelItem[] },
    GetPublicHostelsFilters | undefined,
    { rejectValue: string }
>('publicPg/fetchAll', async (filters, { rejectWithValue }) => {
    try {
        return await fetchPublicHostelsApi(filters);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Hostels load karne me error aaya.'
        );
    }
});

export const fetchPublicHostelByIdThunk = createAsyncThunk<
    PublicHostelDetail,
    string,
    { rejectValue: string }
>('publicPg/fetchById', async (hostelId, { rejectWithValue }) => {
    try {
        return await fetchPublicHostelByIdApi(hostelId);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Room details load nahi ho payi.'
        );
    }
});

const publicPgSlice = createSlice({
    name: 'publicPg',
    initialState,
    reducers: {
        clearSelectedPublicHostel: (state) => {
            state.selectedHostel = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPublicHostelsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPublicHostelsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.cities = action.payload.cities;
                state.hostels = action.payload.hostels;
            })
            .addCase(fetchPublicHostelsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Unable to load hostels.';
            })
            .addCase(fetchPublicHostelByIdThunk.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchPublicHostelByIdThunk.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedHostel = action.payload;
            })
            .addCase(fetchPublicHostelByIdThunk.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Unable to load room details.';
            });
    },
});

export const { clearSelectedPublicHostel } = publicPgSlice.actions;
export default publicPgSlice.reducer;