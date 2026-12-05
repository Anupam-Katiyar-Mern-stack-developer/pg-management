// src/store/slices/superAdmin/support.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    fetchAllSuperAdminSupportTicketsApi,
    fetchSuperAdminSupportDetailsApi,
    replySuperAdminSupportTicketApi,
    updateSuperAdminSupportStatusApi,
} from '../../../services/superAdmin/support.service';
import type {
    ReplySuperAdminSupportPayload,
    SuperAdminSupportTicketDetails,
    SuperAdminSupportTicketItem,
    SupportTicketStatus,
} from '../../../types/superAdminSupport.types';

interface SuperAdminSupportState {
    tickets: SuperAdminSupportTicketItem[];
    selectedTicket: SuperAdminSupportTicketDetails | null;
    loading: boolean;
    detailsLoading: boolean;
    submitting: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: SuperAdminSupportState = {
    tickets: [],
    selectedTicket: null,
    loading: false,
    detailsLoading: false,
    submitting: false,
    error: null,
    successMessage: null,
};

const getErrorMessage = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message || fallback;
    }
    return fallback;
};

export const fetchAllSuperAdminSupportTickets = createAsyncThunk<
    SuperAdminSupportTicketItem[],
    { status?: string; search?: string } | undefined,
    { rejectValue: string }
>('superAdminSupport/fetchAll', async (params, { rejectWithValue }) => {
    try {
        return await fetchAllSuperAdminSupportTicketsApi(params);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load PG Admin support tickets.'));
    }
});

export const fetchSuperAdminSupportDetails = createAsyncThunk<
    SuperAdminSupportTicketDetails,
    string,
    { rejectValue: string }
>('superAdminSupport/fetchDetails', async (ticketId, { rejectWithValue }) => {
    try {
        return await fetchSuperAdminSupportDetailsApi(ticketId);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load ticket conversation.'));
    }
});

export const replySuperAdminSupportTicket = createAsyncThunk<
    {
        ticketId: string;
        nextStatus?: SupportTicketStatus;
        senderName: string;
        message: string;
        reply: {
            id: string;
            senderId: string;
            senderRole: 'SUPER_ADMIN';
            message: string;
            createdAt: string;
        };
    },
    ReplySuperAdminSupportPayload & { senderName: string },
    { rejectValue: string }
>('superAdminSupport/reply', async (payload, { rejectWithValue }) => {
    try {
        const res = await replySuperAdminSupportTicketApi(payload);
        return {
            ticketId: payload.ticketId,
            nextStatus: payload.status,
            senderName: payload.senderName,
            message: res.message,
            reply: res.reply,
        };
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to send response.'));
    }
});

export const updateSuperAdminSupportStatus = createAsyncThunk<
    { message: string; ticket: { id: string; status: SupportTicketStatus } },
    { ticketId: string; status: SupportTicketStatus },
    { rejectValue: string }
>('superAdminSupport/updateStatus', async ({ ticketId, status }, { rejectWithValue }) => {
    try {
        return await updateSuperAdminSupportStatusApi(ticketId, status);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to update ticket status.'));
    }
});

const superAdminSupportSlice = createSlice({
    name: 'superAdminSupport',
    initialState,
    reducers: {
        clearSuperAdminSupportFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        clearSelectedSuperAdminSupport: (state) => {
            state.selectedTicket = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All
            .addCase(fetchAllSuperAdminSupportTickets.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllSuperAdminSupportTickets.fulfilled, (state, action) => {
                state.loading = false;
                state.tickets = action.payload;
            })
            .addCase(fetchAllSuperAdminSupportTickets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load support tickets.';
            })

            // Fetch Details
            .addCase(fetchSuperAdminSupportDetails.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchSuperAdminSupportDetails.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedTicket = action.payload;
            })
            .addCase(fetchSuperAdminSupportDetails.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Failed to load ticket details.';
            })

            // Reply
            .addCase(replySuperAdminSupportTicket.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(replySuperAdminSupportTicket.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                const { ticketId, reply, senderName, nextStatus } = action.payload;

                const resolvedStatus = (current: SupportTicketStatus): SupportTicketStatus =>
                    nextStatus ?? (current === 'OPEN' ? 'IN_PROGRESS' : current);

                if (state.selectedTicket && state.selectedTicket.id === ticketId) {
                    state.selectedTicket.messages.push({
                        ...reply,
                        senderName,
                    });
                    state.selectedTicket.messagesCount += 1;
                    state.selectedTicket.status = resolvedStatus(state.selectedTicket.status);
                }

                const listItem = state.tickets.find((t) => t.id === ticketId);
                if (listItem) {
                    listItem.messagesCount += 1;
                    listItem.updatedAt = reply.createdAt;
                    listItem.status = resolvedStatus(listItem.status);
                }
            })
            .addCase(replySuperAdminSupportTicket.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to send response.';
            })

            // Update Status
            .addCase(updateSuperAdminSupportStatus.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(updateSuperAdminSupportStatus.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                const { id, status } = action.payload.ticket;

                if (state.selectedTicket && state.selectedTicket.id === id) {
                    state.selectedTicket.status = status;
                }
                const listItem = state.tickets.find((t) => t.id === id);
                if (listItem) {
                    listItem.status = status;
                }
            })
            .addCase(updateSuperAdminSupportStatus.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Status update failed.';
            });
    },
});

export const { clearSuperAdminSupportFeedback, clearSelectedSuperAdminSupport } =
    superAdminSupportSlice.actions;
export default superAdminSupportSlice.reducer;