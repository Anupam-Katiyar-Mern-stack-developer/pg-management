// src/store/slices/admin/adminTicketsSlice.ts
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
    fetchAdminTicketsApi,
    type AdminTenantTicketItem,
    type TicketStatus,
} from '../../../services/admin/adminTickets.service';

interface AdminTicketsState {
    tickets: AdminTenantTicketItem[];
    loading: boolean;
    error: string;
}

const initialState: AdminTicketsState = {
    tickets: [],
    loading: false,
    error: '',
};

export const fetchAdminTicketsThunk = createAsyncThunk<AdminTenantTicketItem[]>(
    'adminTickets/fetchAll',
    async () => {
        return await fetchAdminTicketsApi();
    }
);

const adminTicketsSlice = createSlice({
    name: 'adminTickets',
    initialState,
    reducers: {
        updateTicketStatus: (
            state,
            action: PayloadAction<{
                ticketId: string;
                status: TicketStatus;
                resolutionNote?: string;
            }>
        ) => {
            const ticket = state.tickets.find((t) => t.id === action.payload.ticketId);
            if (ticket) {
                ticket.status = action.payload.status;
                if (action.payload.resolutionNote !== undefined) {
                    ticket.resolutionNote = action.payload.resolutionNote;
                }
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAdminTicketsThunk.pending, (state) => {
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminTicketsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.tickets = action.payload;
            })
            .addCase(fetchAdminTicketsThunk.rejected, (state) => {
                state.loading = false;
                state.error = 'Could not load tenant tickets.';
            });
    },
});

export const { updateTicketStatus } = adminTicketsSlice.actions;
export default adminTicketsSlice.reducer;