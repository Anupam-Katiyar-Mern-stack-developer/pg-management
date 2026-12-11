// src/store/slices/tenant/tenantSupportSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    createTenantSupportIssueApi,
    deleteTenantSupportIssueApi,
    fetchTenantSupportIssuesApi,
} from '../../../services/tenant/support.service';
import type {
    CreateTenantSupportIssuePayload,
    TenantSupportIssueItem,
    TenantSupportPgAdminInfo,
    TenantSupportSummary,
} from '../../../types/tenantSupport.types';

interface TenantSupportState {
    issues: TenantSupportIssueItem[];
    summary: TenantSupportSummary;
    pgAdmin: TenantSupportPgAdminInfo | null;
    loading: boolean;
    submitting: boolean;
    deletingId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialSummary: TenantSupportSummary = {
    totalIssues: 0,
    openCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
};

const initialState: TenantSupportState = {
    issues: [],
    summary: initialSummary,
    pgAdmin: null,
    loading: false,
    submitting: false,
    deletingId: null,
    error: null,
    successMessage: null,
};

export const fetchTenantSupportIssuesThunk = createAsyncThunk<
    {
        summary: TenantSupportSummary;
        pgAdmin: TenantSupportPgAdminInfo | null;
        issues: TenantSupportIssueItem[];
    },
    string | undefined,
    { rejectValue: string }
>('tenantSupport/fetchAll', async (status, { rejectWithValue }) => {
    try {
        return await fetchTenantSupportIssuesApi(status);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Support tickets load karne me error aaya.'
        );
    }
});

export const createTenantSupportIssueThunk = createAsyncThunk<
    { message: string; issue: TenantSupportIssueItem },
    CreateTenantSupportIssuePayload,
    { rejectValue: string }
>('tenantSupport/create', async (payload, { rejectWithValue }) => {
    try {
        const res = await createTenantSupportIssueApi(payload);
        return { message: res.message, issue: res.issue };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Support message send nahi ho paya.'
        );
    }
});

export const deleteTenantSupportIssueThunk = createAsyncThunk<
    { message: string; issueId: string },
    string,
    { rejectValue: string }
>('tenantSupport/delete', async (issueId, { rejectWithValue }) => {
    try {
        const res = await deleteTenantSupportIssueApi(issueId);
        return { message: res.message, issueId: res.data.issueId };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Ticket cancel karne me error aaya.'
        );
    }
});

const tenantSupportSlice = createSlice({
    name: 'tenantSupport',
    initialState,
    reducers: {
        clearTenantSupportMessages: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch All Tickets
        builder
            .addCase(fetchTenantSupportIssuesThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTenantSupportIssuesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.summary = action.payload.summary;
                state.pgAdmin = action.payload.pgAdmin;
                state.issues = action.payload.issues;
            })
            .addCase(fetchTenantSupportIssuesThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load support tickets.';
            });

        // Create Ticket
        builder
            .addCase(createTenantSupportIssueThunk.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(createTenantSupportIssueThunk.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                state.issues.unshift(action.payload.issue);
                state.summary.totalIssues += 1;
                state.summary.openCount += 1;
            })
            .addCase(createTenantSupportIssueThunk.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to submit support issue.';
            });

        // Delete / Cancel Ticket
        builder
            .addCase(deleteTenantSupportIssueThunk.pending, (state, action) => {
                state.deletingId = action.meta.arg;
                state.error = null;
            })
            .addCase(deleteTenantSupportIssueThunk.fulfilled, (state, action) => {
                state.deletingId = null;
                state.successMessage = action.payload.message;

                const target = state.issues.find(
                    (i) => String(i.id) === String(action.payload.issueId)
                );
                if (target && target.status === 'OPEN') {
                    state.summary.openCount = Math.max(0, state.summary.openCount - 1);
                }
                state.summary.totalIssues = Math.max(
                    0,
                    state.summary.totalIssues - 1
                );

                state.issues = state.issues.filter(
                    (i) => String(i.id) !== String(action.payload.issueId)
                );
            })
            .addCase(deleteTenantSupportIssueThunk.rejected, (state, action) => {
                state.deletingId = null;
                state.error = action.payload || 'Failed to cancel ticket.';
            });
    },
});

export const { clearTenantSupportMessages } = tenantSupportSlice.actions;
export default tenantSupportSlice.reducer;