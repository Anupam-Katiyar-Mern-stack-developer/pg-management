// src/store/slices/pgAdmin/support.slice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    createPgAdminSupportTicketApi,
    fetchMyPgAdminSupportTicketsApi,
    fetchPgAdminSupportDetailsApi,
    replyPgAdminSupportTicketApi,
} from '../../../services/pgAdmin/support.service';
import type {
    CreatePgAdminSupportPayload,
    PgAdminSupportTicketDetails,
    PgAdminSupportTicketItem,
} from '../../../types/pgAdminSupport.types';

interface PgAdminSupportState {
    tickets: PgAdminSupportTicketItem[];
    selectedTicket: PgAdminSupportTicketDetails | null;
    loading: boolean;
    detailsLoading: boolean;
    submitting: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: PgAdminSupportState = {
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

export const fetchMyPgAdminSupportTickets = createAsyncThunk<
    PgAdminSupportTicketItem[],
    void,
    { rejectValue: string }
>('pgAdminSupport/fetchAll', async (_, { rejectWithValue }) => {
    try {
        return await fetchMyPgAdminSupportTicketsApi();
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load support tickets.'));
    }
});

export const createPgAdminSupportTicket = createAsyncThunk<
    { message: string; ticket: PgAdminSupportTicketItem },
    CreatePgAdminSupportPayload,
    { rejectValue: string }
>('pgAdminSupport/create', async (payload, { rejectWithValue }) => {
    try {
        return await createPgAdminSupportTicketApi(payload);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to submit support ticket.'));
    }
});

export const fetchPgAdminSupportDetails = createAsyncThunk<
    PgAdminSupportTicketDetails,
    string,
    { rejectValue: string }
>('pgAdminSupport/fetchDetails', async (ticketId, { rejectWithValue }) => {
    try {
        return await fetchPgAdminSupportDetailsApi(ticketId);
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to load ticket conversation.'));
    }
});

export const replyPgAdminSupportTicket = createAsyncThunk<
    {
        ticketId: string;
        message: string;
        senderName: string;
        reply: {
            id: string;
            senderId: string;
            senderRole: 'ADMIN';
            message: string;
            createdAt: string;
        };
    },
    { ticketId: string; message: string; senderName: string },
    { rejectValue: string }
>('pgAdminSupport/reply', async ({ ticketId, message, senderName }, { rejectWithValue }) => {
    try {
        const res = await replyPgAdminSupportTicketApi(ticketId, message);
        return {
            ticketId,
            message: res.message,
            senderName,
            reply: res.reply,
        };
    } catch (err) {
        return rejectWithValue(getErrorMessage(err, 'Failed to send reply.'));
    }
});

const pgAdminSupportSlice = createSlice({
    name: 'pgAdminSupport',
    initialState,
    reducers: {
        clearPgAdminSupportFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        clearSelectedPgAdminTicket: (state) => {
            state.selectedTicket = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All
            .addCase(fetchMyPgAdminSupportTickets.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMyPgAdminSupportTickets.fulfilled, (state, action) => {
                state.loading = false;
                state.tickets = action.payload;
            })
            .addCase(fetchMyPgAdminSupportTickets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load support tickets.';
            })

            // Create Ticket
            .addCase(createPgAdminSupportTicket.pending, (state) => {
                state.submitting = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(createPgAdminSupportTicket.fulfilled, (state, action) => {
                state.submitting = false;
                state.successMessage = action.payload.message;
                state.tickets.unshift({
                    ...action.payload.ticket,
                    updatedAt: action.payload.ticket.createdAt,
                    messagesCount: 0,
                    admin: action.payload.ticket.admin ?? {
                        id: '',
                        name: 'You',
                        email: '',
                        phone: null,
                    },
                });
            })
            .addCase(createPgAdminSupportTicket.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to create ticket.';
            })

            // Fetch Details
            .addCase(fetchPgAdminSupportDetails.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchPgAdminSupportDetails.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedTicket = action.payload;
            })
            .addCase(fetchPgAdminSupportDetails.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Failed to load ticket details.';
            })

            // Reply
            .addCase(replyPgAdminSupportTicket.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(replyPgAdminSupportTicket.fulfilled, (state, action) => {
                state.submitting = false;
                const { ticketId, reply, senderName } = action.payload;

                if (state.selectedTicket && state.selectedTicket.id === ticketId) {
                    state.selectedTicket.messages.push({
                        ...reply,
                        senderName,
                    });
                    state.selectedTicket.messagesCount += 1;
                    if (
                        state.selectedTicket.status === 'RESOLVED' ||
                        state.selectedTicket.status === 'CLOSED'
                    ) {
                        state.selectedTicket.status = 'OPEN';
                    }
                }

                const listItem = state.tickets.find((t) => t.id === ticketId);
                if (listItem) {
                    listItem.messagesCount += 1;
                    listItem.updatedAt = reply.createdAt;
                    if (listItem.status === 'RESOLVED' || listItem.status === 'CLOSED') {
                        listItem.status = 'OPEN';
                    }
                }
            })
            .addCase(replyPgAdminSupportTicket.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || 'Failed to send reply.';
            });
    },
});

export const { clearPgAdminSupportFeedback, clearSelectedPgAdminTicket } =
    pgAdminSupportSlice.actions;
export default pgAdminSupportSlice.reducer;