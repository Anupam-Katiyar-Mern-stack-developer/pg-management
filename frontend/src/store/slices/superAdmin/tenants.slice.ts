// src/store/slices/superAdmin/tenants.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    fetchAllSuperAdminTenantsApi,
    fetchSuperAdminTenantDetailsApi,
    toggleSuperAdminTenantBlockApi,
} from '../../../services/superAdmin/tenants.service';
import type {
    SuperAdminTenantFullDetails,
    SuperAdminTenantListItem,
} from '../../../types/superAdminTenants.types';

interface SuperAdminTenantsState {
    tenants: SuperAdminTenantListItem[];
    selectedTenant: SuperAdminTenantFullDetails | null;
    listLoading: boolean;
    detailsLoading: boolean;
    actionLoadingId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: SuperAdminTenantsState = {
    tenants: [],
    selectedTenant: null,
    listLoading: false,
    detailsLoading: false,
    actionLoadingId: null,
    error: null,
    successMessage: null,
};

const extractError = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message || fallback;
    }
    return fallback;
};

export const fetchSuperAdminTenants = createAsyncThunk<
    SuperAdminTenantListItem[],
    { search?: string; status?: string } | undefined,
    { rejectValue: string }
>('superAdminTenants/fetchAll', async (params, { rejectWithValue }) => {
    try {
        return await fetchAllSuperAdminTenantsApi(params);
    } catch (err) {
        return rejectWithValue(extractError(err, 'Failed to fetch tenants.'));
    }
});

export const fetchSuperAdminTenantDetails = createAsyncThunk<
    SuperAdminTenantFullDetails,
    string,
    { rejectValue: string }
>('superAdminTenants/fetchDetails', async (tenantId, { rejectWithValue }) => {
    try {
        return await fetchSuperAdminTenantDetailsApi(tenantId);
    } catch (err) {
        return rejectWithValue(extractError(err, 'Failed to load tenant details.'));
    }
});

export const toggleSuperAdminTenantBlock = createAsyncThunk<
    {
        message: string;
        tenant: { id: string; name: string; email: string; isBlocked: boolean };
    },
    { tenantId: string; isBlocked: boolean },
    { rejectValue: string }
>('superAdminTenants/toggleBlock', async ({ tenantId, isBlocked }, { rejectWithValue }) => {
    try {
        return await toggleSuperAdminTenantBlockApi(tenantId, isBlocked);
    } catch (err) {
        return rejectWithValue(extractError(err, 'Failed to update tenant block status.'));
    }
});

const superAdminTenantsSlice = createSlice({
    name: 'superAdminTenants',
    initialState,
    reducers: {
        clearSuperAdminTenantsFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        clearSelectedTenant: (state) => {
            state.selectedTenant = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All Tenants
            .addCase(fetchSuperAdminTenants.pending, (state) => {
                state.listLoading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminTenants.fulfilled, (state, action) => {
                state.listLoading = false;
                state.tenants = action.payload;
            })
            .addCase(fetchSuperAdminTenants.rejected, (state, action) => {
                state.listLoading = false;
                state.error = action.payload || 'Failed to load tenants.';
            })

            // Fetch Single Tenant Details
            .addCase(fetchSuperAdminTenantDetails.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminTenantDetails.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedTenant = action.payload;
            })
            .addCase(fetchSuperAdminTenantDetails.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Failed to load tenant details.';
            })

            // Toggle Block / Unblock
            .addCase(toggleSuperAdminTenantBlock.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg.tenantId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(toggleSuperAdminTenantBlock.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;

                const { id, isBlocked } = action.payload.tenant;
                const listItem = state.tenants.find((t) => t.id === id);
                if (listItem) {
                    listItem.isBlocked = isBlocked;
                }
                if (state.selectedTenant && state.selectedTenant.id === id) {
                    state.selectedTenant.isBlocked = isBlocked;
                }
            })
            .addCase(toggleSuperAdminTenantBlock.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Block action failed.';
            });
    },
});

export const { clearSuperAdminTenantsFeedback, clearSelectedTenant } =
    superAdminTenantsSlice.actions;
export default superAdminTenantsSlice.reducer;