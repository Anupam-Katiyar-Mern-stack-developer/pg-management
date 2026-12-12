// src/store/slices/tenant/tenantProfileSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    changeTenantPasswordApi,
    fetchTenantProfileApi,
    updateTenantProfileApi,
    uploadTenantDocumentApi,
} from '../../../services/tenant/profile.service';
import type {
    ChangeTenantPasswordPayload,
    TenantProfileData,
    TenantUploadedDocumentItem,
    UpdateTenantProfilePayload,
} from '../../../types/tenantProfile.types';

interface TenantProfileState {
    profile: TenantProfileData | null;
    loading: boolean;
    savingProfile: boolean;
    changingPassword: boolean;
    uploadingDoc: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: TenantProfileState = {
    profile: null,
    loading: false,
    savingProfile: false,
    changingPassword: false,
    uploadingDoc: false,
    error: null,
    successMessage: null,
};

export const fetchTenantProfileThunk = createAsyncThunk<
    TenantProfileData,
    void,
    { rejectValue: string }
>('tenantProfile/fetch', async (_, { rejectWithValue }) => {
    try {
        return await fetchTenantProfileApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Tenant profile load karne me error aaya.'
        );
    }
});

export const updateTenantProfileThunk = createAsyncThunk<
    {
        message: string;
        data: {
            userId: string;
            loginId: string;
            name: string;
            email: string;
            phone: string;
        };
    },
    UpdateTenantProfilePayload,
    { rejectValue: string }
>('tenantProfile/update', async (payload, { rejectWithValue }) => {
    try {
        const res = await updateTenantProfileApi(payload);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Profile update nahi ho payi.'
        );
    }
});

export const changeTenantPasswordThunk = createAsyncThunk<
    string,
    ChangeTenantPasswordPayload,
    { rejectValue: string }
>('tenantProfile/changePassword', async (payload, { rejectWithValue }) => {
    try {
        const res = await changeTenantPasswordApi(payload);
        return res.message;
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Password update nahi ho paya.'
        );
    }
});

export const uploadTenantDocumentThunk = createAsyncThunk<
    {
        message: string;
        data: {
            aadharDocUrl: string;
            documents: TenantUploadedDocumentItem[];
        };
    },
    File,
    { rejectValue: string }
>('tenantProfile/uploadDocument', async (file, { rejectWithValue }) => {
    try {
        const res = await uploadTenantDocumentApi(file);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'ID document upload nahi ho paya.'
        );
    }
});

const tenantProfileSlice = createSlice({
    name: 'tenantProfile',
    initialState,
    reducers: {
        clearTenantProfileFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch Profile
        builder
            .addCase(fetchTenantProfileThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTenantProfileThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(fetchTenantProfileThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load profile.';
            });

        // Update Profile
        builder
            .addCase(updateTenantProfileThunk.pending, (state) => {
                state.savingProfile = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updateTenantProfileThunk.fulfilled, (state, action) => {
                state.savingProfile = false;
                state.successMessage = action.payload.message;
                if (state.profile) {
                    state.profile.name = action.payload.data.name;
                    state.profile.email = action.payload.data.email;
                    state.profile.phone = action.payload.data.phone;
                }
            })
            .addCase(updateTenantProfileThunk.rejected, (state, action) => {
                state.savingProfile = false;
                state.error = action.payload || 'Failed to update profile.';
            });

        // Change Password
        builder
            .addCase(changeTenantPasswordThunk.pending, (state) => {
                state.changingPassword = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(changeTenantPasswordThunk.fulfilled, (state, action) => {
                state.changingPassword = false;
                state.successMessage = action.payload;
            })
            .addCase(changeTenantPasswordThunk.rejected, (state, action) => {
                state.changingPassword = false;
                state.error = action.payload || 'Failed to change password.';
            });

        // Upload / Replace ID Document
        builder
            .addCase(uploadTenantDocumentThunk.pending, (state) => {
                state.uploadingDoc = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(uploadTenantDocumentThunk.fulfilled, (state, action) => {
                state.uploadingDoc = false;
                state.successMessage = action.payload.message;
                if (state.profile) {
                    state.profile.aadharDocUrl = action.payload.data.aadharDocUrl;
                    state.profile.documents = action.payload.data.documents;
                }
            })
            .addCase(uploadTenantDocumentThunk.rejected, (state, action) => {
                state.uploadingDoc = false;
                state.error = action.payload || 'Failed to upload ID document.';
            });
    },
});

export const { clearTenantProfileFeedback } = tenantProfileSlice.actions;
export default tenantProfileSlice.reducer;