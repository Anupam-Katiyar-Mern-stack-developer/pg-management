// src/store/slices/superAdmin/siteSettings.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    fetchPublicSiteSettingsApi,
    fetchSuperAdminSiteSettingsApi,
    updateSuperAdminSiteSettingsApi,
} from '../../../services/superAdmin/siteSettings.service';
import type {
    SiteSettingsData,
    UpdateSiteSettingsFormPayload,
} from '../../../types/siteSettings.types';

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
    id: 1,
    branding: {
        siteName: 'StayFlow',
        tagline: 'Smart PG & Hostel Management Platform',
        logoUrl: null,
        faviconUrl: null,
        heroBannerUrl: null,
    },
    landing: {
        heroTitle: 'Find Verified PGs & Hostels Near You',
        heroSubtitle:
            'Zero brokerage, transparent monthly rent, digital KYC, and instant support.',
        announcementText: null,
        announcementActive: false,
        featuredCities: ['Kanpur', 'Noida', 'Bengaluru', 'Delhi', 'Lucknow'],
        footerAbout:
            'StayFlow connects students and working professionals with verified, comfortable PG accommodations.',
        copyrightText: '© 2026 StayFlow. All rights reserved.',
    },
    seo: {
        metaTitle: 'StayFlow — Verified PGs & Hostel Booking Platform',
        metaDescription:
            'Discover verified boys, girls, and co-ed PGs with transparent rent and hassle-free living.',
        metaKeywords: ['PG near me', 'hostel booking', 'boys PG', 'girls PG'],
        ogImageUrl: null,
        googleAnalyticsId: null,
        robotsIndex: true,
    },
    contact: {
        supportEmail: 'support@stayflow.in',
        supportPhone: '+91-9999999999',
        whatsappNumber: null,
        officeAddress: null,
        socialLinks: {
            instagram: '',
            facebook: '',
            linkedin: '',
            twitter: '',
            youtube: '',
        },
    },
    platform: {
        maintenanceMode: false,
        maintenanceMessage:
            'We are performing scheduled maintenance. Please check back shortly.',
        allowAdminRegistration: true,
        defaultAllowedPgCount: 1,
    },
    updatedAt: new Date().toISOString(),
};

interface SiteSettingsState {
    settings: SiteSettingsData;
    loaded: boolean;
    loading: boolean;
    saving: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: SiteSettingsState = {
    settings: DEFAULT_SITE_SETTINGS,
    loaded: false,
    loading: false,
    saving: false,
    error: null,
    successMessage: null,
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message || fallback;
    }
    return fallback;
};

export const fetchPublicSiteSettings = createAsyncThunk<
    SiteSettingsData,
    void,
    { rejectValue: string }
>('siteSettings/fetchPublic', async (_, { rejectWithValue }) => {
    try {
        return await fetchPublicSiteSettingsApi();
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load site configuration.'));
    }
});

export const fetchSuperAdminSiteSettings = createAsyncThunk<
    SiteSettingsData,
    void,
    { rejectValue: string }
>('siteSettings/fetchAdmin', async (_, { rejectWithValue }) => {
    try {
        return await fetchSuperAdminSiteSettingsApi();
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load site settings.'));
    }
});

export const updateSuperAdminSiteSettings = createAsyncThunk<
    { message: string; settings: SiteSettingsData },
    UpdateSiteSettingsFormPayload,
    { rejectValue: string }
>('siteSettings/update', async (payload, { rejectWithValue }) => {
    try {
        return await updateSuperAdminSiteSettingsApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update site settings.'));
    }
});

const siteSettingsSlice = createSlice({
    name: 'siteSettings',
    initialState,
    reducers: {
        clearSiteSettingsFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Public Fetch
            .addCase(fetchPublicSiteSettings.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchPublicSiteSettings.fulfilled, (state, action) => {
                state.loading = false;
                state.loaded = true;
                state.settings = action.payload;
            })
            .addCase(fetchPublicSiteSettings.rejected, (state) => {
                state.loading = false;
                state.loaded = true;
            })

            // Super Admin Fetch
            .addCase(fetchSuperAdminSiteSettings.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminSiteSettings.fulfilled, (state, action) => {
                state.loading = false;
                state.loaded = true;
                state.settings = action.payload;
            })
            .addCase(fetchSuperAdminSiteSettings.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load site settings.';
            })

            // Super Admin Update (Live syncs global state immediately!)
            .addCase(updateSuperAdminSiteSettings.pending, (state) => {
                state.saving = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updateSuperAdminSiteSettings.fulfilled, (state, action) => {
                state.saving = false;
                state.successMessage = action.payload.message;
                state.settings = action.payload.settings;
            })
            .addCase(updateSuperAdminSiteSettings.rejected, (state, action) => {
                state.saving = false;
                state.error = action.payload || 'Failed to save site settings.';
            });
    },
});

export const { clearSiteSettingsFeedback } = siteSettingsSlice.actions;
export default siteSettingsSlice.reducer;