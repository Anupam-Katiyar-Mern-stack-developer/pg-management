// src/store/slices/pgAdmin/pgAdminTenantSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchMyPgPropertiesApi } from '../../../services/pgAdmin/properties.service';
import {
    createTenantApi,
    deleteTenantApi,
    fetchMyTenantsApi,
    fetchTenantDetailsApi,
    toggleBlockTenantApi,
} from '../../../services/pgAdmin/tenant.service';
import type { PgPropertyWithRooms } from '../../../types/pgAdminProperty.types';
import type {
    AdminTenantItem,
    CreateTenantFormPayload,
    CreatedTenantResponseData,
    TenantFullDetails,
    ToggleBlockTenantResult,
} from '../../../types/pgAdminTenant.types';

interface PgAdminTenantState {
    tenants: AdminTenantItem[];
    selectedTenant: TenantFullDetails | null;
    properties: PgPropertyWithRooms[];
    loading: boolean;
    detailsLoading: boolean;
    submitting: boolean;
    actionLoadingId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: PgAdminTenantState = {
    tenants: [],
    selectedTenant: null,
    properties: [],
    loading: false,
    detailsLoading: false,
    submitting: false,
    actionLoadingId: null,
    error: null,
    successMessage: null,
};

export const fetchMyTenantsThunk = createAsyncThunk<
    AdminTenantItem[],
    void,
    { rejectValue: string }
>('pgAdminTenant/fetchAll', async (_, { rejectWithValue }) => {
    try {
        return await fetchMyTenantsApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenants load karne me error aaya.'
        );
    }
});

export const fetchTenantDetailsThunk = createAsyncThunk<
    TenantFullDetails,
    string,
    { rejectValue: string }
>('pgAdminTenant/fetchDetails', async (tenantId, { rejectWithValue }) => {
    try {
        return await fetchTenantDetailsApi(tenantId);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenant details load nahi ho payi.'
        );
    }
});

export const fetchTenantPropertiesThunk = createAsyncThunk<
    PgPropertyWithRooms[],
    void,
    { rejectValue: string }
>('pgAdminTenant/fetchProperties', async (_, { rejectWithValue }) => {
    try {
        const res = await fetchMyPgPropertiesApi();
        return res.properties;
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'PG properties load nahi ho payi.'
        );
    }
});

export const createTenantThunk = createAsyncThunk<
    { success: boolean; message: string; data: CreatedTenantResponseData },
    CreateTenantFormPayload,
    { rejectValue: string }
>('pgAdminTenant/create', async (payload, { rejectWithValue }) => {
    try {
        return await createTenantApi(payload);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenant register karne me problem aayi.'
        );
    }
});

export const toggleBlockTenantThunk = createAsyncThunk<
    { message: string; data: ToggleBlockTenantResult },
    { tenantId: string; isBlocked?: boolean },
    { rejectValue: string }
>('pgAdminTenant/toggleBlock', async ({ tenantId, isBlocked }, { rejectWithValue }) => {
    try {
        const res = await toggleBlockTenantApi(tenantId, isBlocked);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenant status update nahi ho paya.'
        );
    }
});

export const deleteTenantThunk = createAsyncThunk<
    { message: string; tenantId: string },
    string,
    { rejectValue: string }
>('pgAdminTenant/delete', async (tenantId, { rejectWithValue }) => {
    try {
        const res = await deleteTenantApi(tenantId);
        return { message: res.message, tenantId: res.data.tenantId };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenant delete karne me error aaya.'
        );
    }
});

const pgAdminTenantSlice = createSlice({
    name: 'pgAdminTenant',
    initialState,
    reducers: {
        clearTenantMessages: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        clearSelectedTenant: (state) => {
            state.selectedTenant = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch All Tenants
        builder
            .addCase(fetchMyTenantsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMyTenantsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.tenants = action.payload;
            })
            .addCase(fetchMyTenantsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to fetch tenants.';
            });

        // Fetch Tenant Details
        builder
            .addCase(fetchTenantDetailsThunk.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchTenantDetailsThunk.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedTenant = action.payload;
            })
            .addCase(fetchTenantDetailsThunk.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Failed to load tenant details.';
            });

        // Fetch Properties
        builder.addCase(fetchTenantPropertiesThunk.fulfilled, (state, action) => {
            state.properties = action.payload;
        });

        // Create Tenant
        builder
            .addCase(createTenantThunk.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(createTenantThunk.fulfilled, (state, action) => {
                state.submitting = false;
                const { user, profile } = action.payload.data;
                state.successMessage = `${action.payload.message} (Login ID: ${user.loginId})`;

                const matchedPg = state.properties.find(
                    (p) => String(p.id) === String(profile.propertyId)
                );
                const matchedRoom = matchedPg?.rooms.find(
                    (r) => String(r.id) === String(profile.roomId)
                );

                state.tenants.unshift({
                    id: profile.id,
                    userId: user.id,
                    loginId: user.loginId,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    propertyId: profile.propertyId,
                    pgName: matchedPg?.name || null,
                    roomId: profile.roomId,
                    roomNumber: matchedRoom?.roomNumber || null,
                    bedLabel: profile.bedLabel,
                    aadharNumber: profile.aadharNumber,
                    aadharDocUrl: profile.aadharDocUrl,
                    permanentAddress: profile.permanentAddress,
                    emergencyContact: profile.emergencyContact,
                    monthlyRent: profile.monthlyRent,
                    securityDeposit: profile.securityDeposit,
                    joiningDate: profile.joiningDate,
                    isBlocked: false,
                    isActive: true,
                    status: 'ACTIVE',
                    createdAt: profile.createdAt,
                });
            })
            .addCase(createTenantThunk.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to register tenant.';
            });

        // Block / Unblock Tenant
        builder
            .addCase(toggleBlockTenantThunk.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg.tenantId;
                state.error = null;
            })
            .addCase(toggleBlockTenantThunk.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;
                const { tenantId, isBlocked, isActive, status } = action.payload.data;

                // List state update
                const idx = state.tenants.findIndex((t) => String(t.id) === String(tenantId));
                if (idx !== -1) {
                    state.tenants[idx].isBlocked = isBlocked;
                    state.tenants[idx].isActive = isActive;
                    state.tenants[idx].status = status;
                }

                // Details page state update
                if (state.selectedTenant && String(state.selectedTenant.id) === String(tenantId)) {
                    state.selectedTenant.isBlocked = isBlocked;
                    state.selectedTenant.isActive = isActive;
                    state.selectedTenant.status = status;
                }
            })
            .addCase(toggleBlockTenantThunk.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Failed to update status.';
            });

        // Delete Tenant
        builder
            .addCase(deleteTenantThunk.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg;
                state.error = null;
            })
            .addCase(deleteTenantThunk.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;
                state.tenants = state.tenants.filter(
                    (t) => String(t.id) !== String(action.payload.tenantId)
                );
                if (
                    state.selectedTenant &&
                    String(state.selectedTenant.id) === String(action.payload.tenantId)
                ) {
                    state.selectedTenant = null;
                }
            })
            .addCase(deleteTenantThunk.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Failed to delete tenant.';
            });
    },
});

export const { clearTenantMessages, clearSelectedTenant } = pgAdminTenantSlice.actions;
export default pgAdminTenantSlice.reducer;