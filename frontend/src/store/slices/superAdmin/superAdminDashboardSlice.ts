// src/store/slices/superAdmin/superAdminDashboardSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchSuperAdminDashboardApi } from '../../../services/superAdmin/dashboard.service';
import type { SuperAdminDashboardData } from '../../../types/superAdminDashboard.types';

interface SuperAdminDashboardState {
    dashboard: SuperAdminDashboardData | null;
    loading: boolean;
    refreshing: boolean;
    error: string | null;
    lastFetchedAt: string | null;
}

const initialState: SuperAdminDashboardState = {
    dashboard: null,
    loading: false,
    refreshing: false,
    error: null,
    lastFetchedAt: null,
};

export const fetchSuperAdminDashboardThunk = createAsyncThunk<
    SuperAdminDashboardData,
    { silent?: boolean } | undefined,
    { rejectValue: string }
>('superAdminDashboard/fetch', async (_arg, { rejectWithValue }) => {
    try {
        return await fetchSuperAdminDashboardApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message ||
            'Super Admin dashboard load karne me error aaya.'
        );
    }
});

const superAdminDashboardSlice = createSlice({
    name: 'superAdminDashboard',
    initialState,
    reducers: {
        clearSuperAdminDashboardError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchSuperAdminDashboardThunk.pending, (state, action) => {
                const isSilent = Boolean(action.meta.arg?.silent && state.dashboard);
                if (isSilent) {
                    state.refreshing = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchSuperAdminDashboardThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.dashboard = action.payload;
                state.lastFetchedAt = new Date().toISOString();
            })
            .addCase(fetchSuperAdminDashboardThunk.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.error =
                    action.payload || 'Failed to load Super Admin dashboard.';
            });
    },
});

export const { clearSuperAdminDashboardError } =
    superAdminDashboardSlice.actions;

export default superAdminDashboardSlice.reducer;