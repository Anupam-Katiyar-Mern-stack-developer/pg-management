// src/store/slices/pgAdmin/pgAdminDashboardSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchPgAdminDashboardApi } from '../../../services/pgAdmin/dashboard.service';
import type { PgAdminDashboardData } from '../../../types/pgAdminDashboard.types';

interface PgAdminDashboardState {
    dashboard: PgAdminDashboardData | null;
    loading: boolean;
    refreshing: boolean;
    error: string | null;
    lastFetchedAt: string | null;
}

const initialState: PgAdminDashboardState = {
    dashboard: null,
    loading: false,
    refreshing: false,
    error: null,
    lastFetchedAt: null,
};

export const fetchPgAdminDashboardThunk = createAsyncThunk<
    PgAdminDashboardData,
    { silent?: boolean } | undefined,
    { rejectValue: string }
>('pgAdminDashboard/fetch', async (_arg, { rejectWithValue }) => {
    try {
        return await fetchPgAdminDashboardApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Failed to load PG Admin dashboard.'
        );
    }
});

const pgAdminDashboardSlice = createSlice({
    name: 'pgAdminDashboard',
    initialState,
    reducers: {
        clearPgAdminDashboardError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPgAdminDashboardThunk.pending, (state, action) => {
                const isSilent = Boolean(action.meta.arg?.silent && state.dashboard);
                if (isSilent) {
                    state.refreshing = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchPgAdminDashboardThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.dashboard = action.payload;
                state.lastFetchedAt = new Date().toISOString();
            })
            .addCase(fetchPgAdminDashboardThunk.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.error =
                    action.payload || 'Unable to load dashboard data.';
            });
    },
});

export const { clearPgAdminDashboardError } = pgAdminDashboardSlice.actions;

export default pgAdminDashboardSlice.reducer;