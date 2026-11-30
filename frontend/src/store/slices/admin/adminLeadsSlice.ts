
// src/store/slices/admin/adminLeadsSlice.ts
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
    fetchAdminLeadByIdApi,
    fetchAdminLeadsApi,
    type AdminLeadItem,
    type LeadStatus,
} from '../../../services/admin/adminLeads.service';

interface AdminLeadsState {
    leads: AdminLeadItem[];
    selectedLead: AdminLeadItem | null;
    loading: boolean;
    detailsLoading: boolean;
    error: string;
}

const initialState: AdminLeadsState = {
    leads: [],
    selectedLead: null,
    loading: false,
    detailsLoading: false,
    error: '',
};

export const fetchAdminLeadsThunk = createAsyncThunk<AdminLeadItem[]>(
    'adminLeads/fetchAll',
    async () => {
        return await fetchAdminLeadsApi();
    }
);

export const fetchAdminLeadByIdThunk = createAsyncThunk<AdminLeadItem | null, string>(
    'adminLeads/fetchById',
    async (leadId) => {
        return await fetchAdminLeadByIdApi(leadId);
    }
);

const adminLeadsSlice = createSlice({
    name: 'adminLeads',
    initialState,
    reducers: {
        updateLeadStatus: (
            state,
            action: PayloadAction<{ leadId: string; status: LeadStatus }>
        ) => {
            const { leadId, status } = action.payload;
            const item = state.leads.find((l) => l.id === leadId);
            if (item) item.status = status;
            if (state.selectedLead?.id === leadId) {
                state.selectedLead.status = status;
            }
        },
        updateLeadNote: (
            state,
            action: PayloadAction<{ leadId: string; adminNote: string }>
        ) => {
            const { leadId, adminNote } = action.payload;
            const item = state.leads.find((l) => l.id === leadId);
            if (item) item.adminNote = adminNote;
            if (state.selectedLead?.id === leadId) {
                state.selectedLead.adminNote = adminNote;
            }
        },
        clearSelectedLead: (state) => {
            state.selectedLead = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch all leads
            .addCase(fetchAdminLeadsThunk.pending, (state) => {
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminLeadsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.leads = action.payload;
            })
            .addCase(fetchAdminLeadsThunk.rejected, (state) => {
                state.loading = false;
                state.error = 'Could not load visit leads.';
            })
            // Fetch single lead
            .addCase(fetchAdminLeadByIdThunk.pending, (state) => {
                state.detailsLoading = true;
            })
            .addCase(fetchAdminLeadByIdThunk.fulfilled, (state, action) => {
                state.detailsLoading = false;
                // Agar list mein already updated lead hai toh usko prefer karo
                const existing = state.leads.find((l) => l.id === action.payload?.id);
                state.selectedLead = existing ?? action.payload;
            })
            .addCase(fetchAdminLeadByIdThunk.rejected, (state) => {
                state.detailsLoading = false;
            });
    },
});

export const { updateLeadStatus, updateLeadNote, clearSelectedLead } = adminLeadsSlice.actions;
export default adminLeadsSlice.reducer;