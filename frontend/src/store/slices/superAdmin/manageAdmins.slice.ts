// src/store/slices/superAdmin/manageAdmins.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    approvePgAdminApi,
    fetchAllPgAdminsApi,
    rejectPgAdminApi,
    togglePgAdminStatusApi,
    updatePgAdminPermissionsApi,
} from '../../../services/superAdmin/manageAdmins.service';
import type {
    AdminStatusAction,
    PgAdminItem,
    UpdateAdminPermissionsPayload,
} from '../../../types/superAdmin.types';

interface ManageAdminsState {
    admins: PgAdminItem[];
    loading: boolean;
    actionLoadingId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: ManageAdminsState = {
    admins: [],
    loading: false,
    actionLoadingId: null,
    error: null,
    successMessage: null,
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message || fallback;
    }
    return fallback;
};

export const fetchPgAdmins = createAsyncThunk<
    PgAdminItem[],
    string | undefined,
    { rejectValue: string }
>('superAdmin/fetchPgAdmins', async (status, { rejectWithValue }) => {
    try {
        return await fetchAllPgAdminsApi(status);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to fetch PG Admins.'));
    }
});

export const approvePgAdmin = createAsyncThunk<
    { message: string; adminId: string },
    string,
    { rejectValue: string }
>('superAdmin/approvePgAdmin', async (adminId, { rejectWithValue }) => {
    try {
        return await approvePgAdminApi(adminId);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to approve PG Admin.'));
    }
});

export const rejectPgAdmin = createAsyncThunk<
    { message: string; adminId: string },
    { adminId: string; reason?: string },
    { rejectValue: string }
>('superAdmin/rejectPgAdmin', async ({ adminId, reason }, { rejectWithValue }) => {
    try {
        return await rejectPgAdminApi(adminId, reason);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to reject PG Admin.'));
    }
});

export const togglePgAdminStatus = createAsyncThunk<
    { message: string; adminId: string; action: AdminStatusAction },
    { adminId: string; action: AdminStatusAction },
    { rejectValue: string }
>('superAdmin/togglePgAdminStatus', async ({ adminId, action }, { rejectWithValue }) => {
    try {
        return await togglePgAdminStatusApi(adminId, action);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update PG Admin status.'));
    }
});

export const updatePgAdminPermissions = createAsyncThunk<
    { message: string; adminId: string; permissions: PgAdminItem['permissions'] },
    { adminId: string; permissions: UpdateAdminPermissionsPayload },
    { rejectValue: string }
>(
    'superAdmin/updatePgAdminPermissions',
    async ({ adminId, permissions }, { rejectWithValue }) => {
        try {
            return await updatePgAdminPermissionsApi(adminId, permissions);
        } catch (err) {
            return rejectWithValue(getErrorMessage(err, 'Failed to update permissions.'));
        }
    }
);

const manageAdminsSlice = createSlice({
    name: 'manageAdmins',
    initialState,
    reducers: {
        clearManageAdminsFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All Admins
            .addCase(fetchPgAdmins.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPgAdmins.fulfilled, (state, action) => {
                state.loading = false;
                state.admins = action.payload;
            })
            .addCase(fetchPgAdmins.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load PG Admins.';
            })

            // Approve Admin
            .addCase(approvePgAdmin.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(approvePgAdmin.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;
                const target = state.admins.find((a) => a.id === action.payload.adminId);
                if (target) {
                    target.approvalStatus = 'APPROVED';
                    target.isActive = true;
                    target.isBlocked = false;
                }
            })
            .addCase(approvePgAdmin.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Approval failed.';
            })

            // Reject Admin
            .addCase(rejectPgAdmin.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg.adminId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(rejectPgAdmin.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;
                const target = state.admins.find((a) => a.id === action.payload.adminId);
                if (target) {
                    target.approvalStatus = 'REJECTED';
                    target.isActive = false;
                }
            })
            .addCase(rejectPgAdmin.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Rejection failed.';
            })

            // Suspend / Activate Admin
            .addCase(togglePgAdminStatus.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg.adminId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(togglePgAdminStatus.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;
                const target = state.admins.find((a) => a.id === action.payload.adminId);
                if (target) {
                    const isSuspending = action.payload.action === 'SUSPEND';
                    target.approvalStatus = isSuspending ? 'SUSPENDED' : 'APPROVED';
                    target.isActive = !isSuspending;
                }
            })
            .addCase(togglePgAdminStatus.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Status update failed.';
            })

            // Update Permissions
            .addCase(updatePgAdminPermissions.pending, (state, action) => {
                state.actionLoadingId = action.meta.arg.adminId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updatePgAdminPermissions.fulfilled, (state, action) => {
                state.actionLoadingId = null;
                state.successMessage = action.payload.message;
                const target = state.admins.find((a) => a.id === action.payload.adminId);
                if (target) {
                    target.permissions = action.payload.permissions;
                }
            })
            .addCase(updatePgAdminPermissions.rejected, (state, action) => {
                state.actionLoadingId = null;
                state.error = action.payload || 'Permissions update failed.';
            });
    },
});

export const { clearManageAdminsFeedback } = manageAdminsSlice.actions;
export default manageAdminsSlice.reducer;