// src/store/slices/admin/adminLeads.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    deleteAdminLeadApi,
    fetchAdminLeadsApi,
    updateAdminLeadStatusApi,
} from '../../../services/pgAdmin/Leads.service';
import type {
    AdminLeadItem,
    AdminLeadStatus,
    AdminLeadsSummary,
    GetAdminLeadsFilters,
    GetAdminLeadsResponse,
} from '../../../types/adminLeads.types';

interface AdminLeadsState {
    leads: AdminLeadItem[];
    summary: AdminLeadsSummary;
    properties: { id: string; name: string }[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        limit: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
    loading: boolean;
    updatingLeadId: string | null;
    deletingLeadId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialState: AdminLeadsState = {
    leads: [],
    summary: {
        total: 0,
        pending: 0,
        contacted: 0,
        visited: 0,
        converted: 0,
        closed: 0,
    },
    properties: [],
    pagination: {
        currentPage: 1,
        totalPages: 0,
        totalItems: 0,
        limit: 10,
        hasNextPage: false,
        hasPrevPage: false,
    },
    loading: false,
    updatingLeadId: null,
    deletingLeadId: null,
    error: null,
    successMessage: null,
};

export const fetchAdminLeadsThunk = createAsyncThunk<
    GetAdminLeadsResponse,
    GetAdminLeadsFilters | undefined,
    { rejectValue: string }
>('adminLeads/fetchAll', async (filters, { rejectWithValue }) => {
    try {
        return await fetchAdminLeadsApi(filters);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Leads load karne me error aaya.'
        );
    }
});

export const updateAdminLeadStatusThunk = createAsyncThunk<
    {
        message: string;
        id: string;
        oldStatus?: AdminLeadStatus;
        newStatus: AdminLeadStatus;
    },
    { leadId: string; status: AdminLeadStatus },
    { rejectValue: string; state: { adminLeads: AdminLeadsState } }
>('adminLeads/updateStatus', async ({ leadId, status }, { rejectWithValue, getState }) => {
    try {
        const existingLead = getState().adminLeads.leads.find(
            (l) => l.id === leadId
        );
        const res = await updateAdminLeadStatusApi(leadId, status);
        return {
            message: res.message,
            id: res.data.id,
            oldStatus: existingLead?.status,
            newStatus: res.data.status,
        };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Lead status update nahi ho paya.'
        );
    }
});

export const deleteAdminLeadThunk = createAsyncThunk<
    { message: string; id: string; deletedStatus?: AdminLeadStatus },
    string,
    { rejectValue: string; state: { adminLeads: AdminLeadsState } }
>('adminLeads/delete', async (leadId, { rejectWithValue, getState }) => {
    try {
        const existingLead = getState().adminLeads.leads.find(
            (l) => l.id === leadId
        );
        const res = await deleteAdminLeadApi(leadId);
        return {
            message: res.message,
            id: leadId,
            deletedStatus: existingLead?.status,
        };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Lead delete nahi ho payi.'
        );
    }
});

const statusToSummaryKey = (
    status: AdminLeadStatus
): keyof Omit<AdminLeadsSummary, 'total'> => {
    return status.toLowerCase() as keyof Omit<AdminLeadsSummary, 'total'>;
};

const adminLeadsSlice = createSlice({
    name: 'adminLeads',
    initialState,
    reducers: {
        clearAdminLeadsFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAdminLeadsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAdminLeadsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.leads = action.payload.leads;
                state.summary = action.payload.summary;
                state.properties = action.payload.properties;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchAdminLeadsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load leads.';
            })

            .addCase(updateAdminLeadStatusThunk.pending, (state, action) => {
                state.updatingLeadId = action.meta.arg.leadId;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(updateAdminLeadStatusThunk.fulfilled, (state, action) => {
                state.updatingLeadId = null;
                state.successMessage = action.payload.message;

                const target = state.leads.find(
                    (l) => l.id === action.payload.id
                );
                if (target) {
                    target.status = action.payload.newStatus;
                }

                // Live update summary pills without needing full reload
                if (
                    action.payload.oldStatus &&
                    action.payload.oldStatus !== action.payload.newStatus
                ) {
                    const oldKey = statusToSummaryKey(action.payload.oldStatus);
                    const newKey = statusToSummaryKey(action.payload.newStatus);
                    if (state.summary[oldKey] > 0) state.summary[oldKey] -= 1;
                    state.summary[newKey] += 1;
                }
            })
            .addCase(updateAdminLeadStatusThunk.rejected, (state, action) => {
                state.updatingLeadId = null;
                state.error = action.payload || 'Failed to update lead status.';
            })

            .addCase(deleteAdminLeadThunk.pending, (state, action) => {
                state.deletingLeadId = action.meta.arg;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(deleteAdminLeadThunk.fulfilled, (state, action) => {
                state.deletingLeadId = null;
                state.successMessage = action.payload.message;
                state.leads = state.leads.filter(
                    (l) => l.id !== action.payload.id
                );
                if (state.summary.total > 0) state.summary.total -= 1;
                if (action.payload.deletedStatus) {
                    const key = statusToSummaryKey(action.payload.deletedStatus);
                    if (state.summary[key] > 0) state.summary[key] -= 1;
                }
            })
            .addCase(deleteAdminLeadThunk.rejected, (state, action) => {
                state.deletingLeadId = null;
                state.error = action.payload || 'Failed to delete lead.';
            });
    },
});

export const { clearAdminLeadsFeedback } = adminLeadsSlice.actions;
export default adminLeadsSlice.reducer;