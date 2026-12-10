// src/store/slices/pgAdmin/pgAdminInvoiceSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    fetchPgAdminInvoicesApi,
    generateBulkTenantInvoicesApi,
    generateSingleTenantInvoiceApi,
    markInvoicePaidApi,
} from '../../../services/pgAdmin/invoice.service';
import type {
    GenerateBulkInvoicesPayload,
    GenerateSingleInvoicePayload,
    MarkInvoicePaidPayload,
    PgAdminInvoicesSummary,
    RentInvoiceItem,
} from '../../../types/pgAdminInvoice.types';

interface PgAdminInvoiceState {
    invoices: RentInvoiceItem[];
    summary: PgAdminInvoicesSummary;
    loading: boolean;
    generating: boolean;
    bulkGenerating: boolean;
    markingPaidId: string | null;
    error: string | null;
    successMessage: string | null;
}

const initialSummary: PgAdminInvoicesSummary = {
    totalInvoices: 0,
    pendingCount: 0,
    paidCount: 0,
    totalBilledAmount: 0,
    totalCollectedAmount: 0,
    totalPendingAmount: 0,
};

const initialState: PgAdminInvoiceState = {
    invoices: [],
    summary: initialSummary,
    loading: false,
    generating: false,
    bulkGenerating: false,
    markingPaidId: null,
    error: null,
    successMessage: null,
};

const recalculateSummary = (
    invoices: RentInvoiceItem[]
): PgAdminInvoicesSummary => {
    let pendingCount = 0;
    let paidCount = 0;
    let totalBilledAmount = 0;
    let totalCollectedAmount = 0;
    let totalPendingAmount = 0;

    for (const inv of invoices) {
        totalBilledAmount += Number(inv.amount || 0);
        totalCollectedAmount += Number(inv.paidAmount || 0);
        totalPendingAmount += Number(inv.dueAmount || 0);

        if (inv.status === 'PAID') {
            paidCount += 1;
        } else {
            pendingCount += 1;
        }
    }

    return {
        totalInvoices: invoices.length,
        pendingCount,
        paidCount,
        totalBilledAmount,
        totalCollectedAmount,
        totalPendingAmount,
    };
};

export const fetchPgAdminInvoicesThunk = createAsyncThunk<
    { summary: PgAdminInvoicesSummary; invoices: RentInvoiceItem[] },
    { tenantId?: string; status?: string; billingMonth?: string } | undefined,
    { rejectValue: string }
>('pgAdminInvoice/fetchAll', async (filters, { rejectWithValue }) => {
    try {
        return await fetchPgAdminInvoicesApi(filters);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Invoices load karne me error aaya.'
        );
    }
});

export const generateSingleInvoiceThunk = createAsyncThunk<
    { message: string; invoice: RentInvoiceItem },
    GenerateSingleInvoicePayload,
    { rejectValue: string }
>('pgAdminInvoice/generateSingle', async (payload, { rejectWithValue }) => {
    try {
        const res = await generateSingleTenantInvoiceApi(payload);
        return { message: res.message, invoice: res.invoice };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Invoice generate nahi ho paya.'
        );
    }
});

export const generateBulkInvoicesThunk = createAsyncThunk<
    {
        message: string;
        data: { createdCount: number; skippedCount: number; billingMonth: string };
    },
    GenerateBulkInvoicesPayload,
    { rejectValue: string }
>('pgAdminInvoice/generateBulk', async (payload, { rejectWithValue }) => {
    try {
        const res = await generateBulkTenantInvoicesApi(payload);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Bulk invoices generate nahi ho paye.'
        );
    }
});

export const markInvoicePaidThunk = createAsyncThunk<
    {
        message: string;
        data: {
            id: string;
            amount: number;
            paidAmount: number;
            status: 'PAID' | 'PARTIAL';
            paymentMode: string;
            paidAt: string;
        };
    },
    MarkInvoicePaidPayload,
    { rejectValue: string }
>('pgAdminInvoice/markPaid', async (payload, { rejectWithValue }) => {
    try {
        const res = await markInvoicePaidApi(payload);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Payment status update nahi ho paya.'
        );
    }
});

const pgAdminInvoiceSlice = createSlice({
    name: 'pgAdminInvoice',
    initialState,
    reducers: {
        clearInvoiceMessages: (state) => {
            state.error = null;
            state.successMessage = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch All Invoices
        builder
            .addCase(fetchPgAdminInvoicesThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPgAdminInvoicesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.summary = action.payload.summary;
                state.invoices = action.payload.invoices;
            })
            .addCase(fetchPgAdminInvoicesThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load invoices.';
            });

        // Generate Single Invoice
        builder
            .addCase(generateSingleInvoiceThunk.pending, (state) => {
                state.generating = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(generateSingleInvoiceThunk.fulfilled, (state, action) => {
                state.generating = false;
                state.successMessage = action.payload.message;
                state.invoices.unshift(action.payload.invoice);
                state.summary = recalculateSummary(state.invoices);
            })
            .addCase(generateSingleInvoiceThunk.rejected, (state, action) => {
                state.generating = false;
                state.error = action.payload || 'Failed to generate invoice.';
            });

        // Generate Bulk Invoices
        builder
            .addCase(generateBulkInvoicesThunk.pending, (state) => {
                state.bulkGenerating = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(generateBulkInvoicesThunk.fulfilled, (state, action) => {
                state.bulkGenerating = false;
                const { createdCount, skippedCount, billingMonth } =
                    action.payload.data;
                state.successMessage = `${createdCount} naye invoices generate hue (${billingMonth}). ${
                    skippedCount > 0 ? `${skippedCount} pehle se bane hue the.` : ''
                }`;
            })
            .addCase(generateBulkInvoicesThunk.rejected, (state, action) => {
                state.bulkGenerating = false;
                state.error = action.payload || 'Bulk generation failed.';
            });

        // Mark Invoice Paid / Partial
        builder
            .addCase(markInvoicePaidThunk.pending, (state, action) => {
                state.markingPaidId = action.meta.arg.invoiceId;
                state.error = null;
            })
            .addCase(markInvoicePaidThunk.fulfilled, (state, action) => {
                state.markingPaidId = null;
                state.successMessage = action.payload.message;

                const { id, amount, paidAmount, status, paymentMode, paidAt } =
                    action.payload.data;

                const idx = state.invoices.findIndex(
                    (inv) => String(inv.id) === String(id)
                );
                if (idx !== -1) {
                    state.invoices[idx].amount = amount;
                    state.invoices[idx].paidAmount = paidAmount;
                    state.invoices[idx].dueAmount = Math.max(0, amount - paidAmount);
                    state.invoices[idx].status = status;
                    state.invoices[idx].paymentMode = paymentMode;
                    state.invoices[idx].paidAt = paidAt;
                }

                state.summary = recalculateSummary(state.invoices);
            })
            .addCase(markInvoicePaidThunk.rejected, (state, action) => {
                state.markingPaidId = null;
                state.error = action.payload || 'Failed to update payment.';
            });
    },
});

export const { clearInvoiceMessages } = pgAdminInvoiceSlice.actions;
export default pgAdminInvoiceSlice.reducer;