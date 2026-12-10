// src/store/slices/tenant/tenantDashboardSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchTenantDashboardApi } from '../../../services/tenant/dashboard.service';
import type { TenantDashboardData } from '../../../types/tenantDashboard.types';

interface TenantDashboardState {
    dashboard: TenantDashboardData | null;
    loading: boolean;
    refreshing: boolean;
    error: string | null;
    lastFetchedAt: string | null;
}

const initialState: TenantDashboardState = {
    dashboard: null,
    loading: false,
    refreshing: false,
    error: null,
    lastFetchedAt: null,
};

export const fetchTenantDashboardThunk = createAsyncThunk<
    TenantDashboardData,
    { silent?: boolean } | undefined,
    { rejectValue: string }
>('tenantDashboard/fetch', async (_arg, { rejectWithValue }) => {
    try {
        return await fetchTenantDashboardApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message ||
                'Tenant dashboard load karne me error aaya.'
        );
    }
});

const tenantDashboardSlice = createSlice({
    name: 'tenantDashboard',
    initialState,
    reducers: {
        clearTenantDashboardError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTenantDashboardThunk.pending, (state, action) => {
                const isSilent = Boolean(action.meta.arg?.silent && state.dashboard);
                if (isSilent) {
                    state.refreshing = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchTenantDashboardThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.dashboard = action.payload;
                state.lastFetchedAt = new Date().toISOString();
            })
            .addCase(fetchTenantDashboardThunk.rejected, (state, action) => {
                state.loading = false;
                state.refreshing = false;
                state.error =
                    action.payload || 'Unable to load tenant dashboard.';
            });
    },
});

export const { clearTenantDashboardError } = tenantDashboardSlice.actions;
export default tenantDashboardSlice.reducer;