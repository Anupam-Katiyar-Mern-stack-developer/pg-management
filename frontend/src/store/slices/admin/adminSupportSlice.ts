// src/store/slices/admin/adminSupportSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    createAdminSupportTicketApi,
    fetchAdminSupportTicketsApi,
    type AdminSupportTicketItem,
    type CreateAdminSupportPayload,
} from '../../../services/admin/adminSupport.service';

interface AdminSupportState {
    tickets: AdminSupportTicketItem[];
    loading: boolean;
    submitting: boolean;
    error: string;
}

const initialState: AdminSupportState = {
    tickets: [],
    loading: false,
    submitting: false,
    error: '',
};

export const fetchAdminSupportTicketsThunk = createAsyncThunk<AdminSupportTicketItem[]>(
    'adminSupport/fetchAll',
    async () => {
        return await fetchAdminSupportTicketsApi();
    }
);

export const createAdminSupportTicketThunk = createAsyncThunk<
    AdminSupportTicketItem,
    CreateAdminSupportPayload
>('adminSupport/create', async (payload) => {
    return await createAdminSupportTicketApi(payload);
});

const adminSupportSlice = createSlice({
    name: 'adminSupport',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch all tickets
            .addCase(fetchAdminSupportTicketsThunk.pending, (state) => {
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminSupportTicketsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.tickets = action.payload;
            })
            .addCase(fetchAdminSupportTicketsThunk.rejected, (state) => {
                state.loading = false;
                state.error = 'Could not load support requests.';
            })
            // Create ticket
            .addCase(createAdminSupportTicketThunk.pending, (state) => {
                state.submitting = true;
            })
            .addCase(createAdminSupportTicketThunk.fulfilled, (state, action) => {
                state.submitting = false;
                state.tickets.unshift(action.payload);
            })
            .addCase(createAdminSupportTicketThunk.rejected, (state) => {
                state.submitting = false;
            });
    },
});

export default adminSupportSlice.reducer;