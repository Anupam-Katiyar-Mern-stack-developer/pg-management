// src/store/slices/tenant/tenantInvoiceSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    fetchTenantInvoiceByIdApi,
    fetchTenantInvoicesApi,
} from '../../../services/tenant/invoice.service';
import type {
    GetTenantInvoicesFilters,
    TenantInvoiceItem,
    TenantInvoicesSummary,
} from '../../../types/tenantInvoice.types';

interface TenantInvoiceState {
    invoices: TenantInvoiceItem[];
    summary: TenantInvoicesSummary;
    selectedInvoice: TenantInvoiceItem | null;
    loading: boolean;
    detailsLoading: boolean;
    error: string | null;
}

const initialSummary: TenantInvoicesSummary = {
    totalInvoices: 0,
    pendingCount: 0,
    paidCount: 0,
    totalBilledAmount: 0,
    totalPaidAmount: 0,
    totalDueAmount: 0,
};

const initialState: TenantInvoiceState = {
    invoices: [],
    summary: initialSummary,
    selectedInvoice: null,
    loading: false,
    detailsLoading: false,
    error: null,
};

export const fetchTenantInvoicesThunk = createAsyncThunk<
    { summary: TenantInvoicesSummary; invoices: TenantInvoiceItem[] },
    GetTenantInvoicesFilters | undefined,
    { rejectValue: string }
>('tenantInvoice/fetchAll', async (filters, { rejectWithValue }) => {
    try {
        return await fetchTenantInvoicesApi(filters);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Aapke invoices load karne me error aaya.'
        );
    }
});

export const fetchTenantInvoiceByIdThunk = createAsyncThunk<
    TenantInvoiceItem,
    string,
    { rejectValue: string }
>('tenantInvoice/fetchById', async (invoiceId, { rejectWithValue }) => {
    try {
        return await fetchTenantInvoiceByIdApi(invoiceId);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Invoice receipt load nahi ho payi.'
        );
    }
});

const tenantInvoiceSlice = createSlice({
    name: 'tenantInvoice',
    initialState,
    reducers: {
        clearSelectedTenantInvoice: (state) => {
            state.selectedInvoice = null;
        },
        clearTenantInvoiceError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch All Tenant Invoices
        builder
            .addCase(fetchTenantInvoicesThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTenantInvoicesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.summary = action.payload.summary;
                state.invoices = action.payload.invoices;
            })
            .addCase(fetchTenantInvoicesThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to load invoices.';
            });

        // Fetch Single Invoice Details
        builder
            .addCase(fetchTenantInvoiceByIdThunk.pending, (state) => {
                state.detailsLoading = true;
                state.error = null;
            })
            .addCase(fetchTenantInvoiceByIdThunk.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedInvoice = action.payload;
            })
            .addCase(fetchTenantInvoiceByIdThunk.rejected, (state, action) => {
                state.detailsLoading = false;
                state.error = action.payload || 'Failed to load invoice receipt.';
            });
    },
});

export const { clearSelectedTenantInvoice, clearTenantInvoiceError } =
    tenantInvoiceSlice.actions;

export default tenantInvoiceSlice.reducer;