// src/store/slices/superAdmin/superAdminProfileSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    changeSuperAdminPasswordApi,
    fetchSuperAdminProfileApi,
    updateSuperAdminProfileApi,
} from '../../../services/superAdmin/profile.service';
import type {
    ChangeSuperAdminPasswordPayload,
    SuperAdminProfileData,
    UpdateSuperAdminProfilePayload,
} from '../../../types/superAdminProfile.types';

interface SuperAdminProfileState {
    profile: SuperAdminProfileData | null;
    loading: boolean;
    savingProfile: boolean;
    changingPassword: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: SuperAdminProfileState = {
    profile: null,
    loading: false,
    savingProfile: false,
    changingPassword: false,
    error: null,
    successMessage: null,
};

export const fetchSuperAdminProfileThunk = createAsyncThunk<
    SuperAdminProfileData,
    void,
    { rejectValue: string }
>('superAdminProfile/fetch', async (_, { rejectWithValue }) => {
    try {
        return await fetchSuperAdminProfileApi();
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Super Admin profile load nahi ho payi.'
        );
    }
});

export const updateSuperAdminProfileThunk = createAsyncThunk<
    { message: string; profile: SuperAdminProfileData },
    UpdateSuperAdminProfilePayload,
    { rejectValue: string }
>('superAdminProfile/update', async (payload, { rejectWithValue }) => {
    try {
        const res = await updateSuperAdminProfileApi(payload);
        return { message: res.message, profile: res.profile };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Profile update karne me error aaya.'
        );
    }
});

export const changeSuperAdminPasswordThunk = createAsyncThunk<
    string,
    ChangeSuperAdminPasswordPayload,
    { rejectValue: string }
>('superAdminProfile/changePassword', async (payload, { rejectWithValue }) => {
    try {
        const res = await changeSuperAdminPasswordApi(payload);
        return res.message;
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Password update nahi ho paya.'
        );
    }
});

const superAdminProfileSlice = createSlice({
    name: 'superAdminProfile',
    initialState,
    reducers: {
        clearSuperAdminProfileFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch Profile
        builder
            .addCase(fetchSuperAdminProfileThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminProfileThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(fetchSuperAdminProfileThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load profile.';
            });

        // Update Profile
        builder
            .addCase(updateSuperAdminProfileThunk.pending, (state) => {
                state.savingProfile = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updateSuperAdminProfileThunk.fulfilled, (state, action) => {
                state.savingProfile = false;
                state.successMessage = action.payload.message;
                state.profile = action.payload.profile;
            })
            .addCase(updateSuperAdminProfileThunk.rejected, (state, action) => {
                state.savingProfile = false;
                state.error = action.payload || 'Failed to update profile.';
            });

        // Change Password
        builder
            .addCase(changeSuperAdminPasswordThunk.pending, (state) => {
                state.changingPassword = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(changeSuperAdminPasswordThunk.fulfilled, (state, action) => {
                state.changingPassword = false;
                state.successMessage = action.payload;
            })
            .addCase(changeSuperAdminPasswordThunk.rejected, (state, action) => {
                state.changingPassword = false;
                state.error = action.payload || 'Failed to change password.';
            });
    },
});

export const { clearSuperAdminProfileFeedback } = superAdminProfileSlice.actions;
export default superAdminProfileSlice.reducer;