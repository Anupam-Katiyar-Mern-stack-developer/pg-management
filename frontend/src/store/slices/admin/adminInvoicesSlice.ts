// src/store/slices/admin/adminInvoicesSlice.ts
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
    fetchAdminInvoicesApi,
    type AdminInvoiceItem,
    type PaymentMode,
} from '../../../services/admin/adminInvoices.service';

interface AdminInvoicesState {
    invoices: AdminInvoiceItem[];
    loading: boolean;
    error: string;
}

const initialState: AdminInvoicesState = {
    invoices: [],
    loading: false,
    error: '',
};

export const fetchAdminInvoicesThunk = createAsyncThunk<AdminInvoiceItem[]>(
    'adminInvoices/fetchAll',
    async () => {
        return await fetchAdminInvoicesApi();
    }
);

const adminInvoicesSlice = createSlice({
    name: 'adminInvoices',
    initialState,
    reducers: {
        markInvoicePaid: (
            state,
            action: PayloadAction<{ invoiceId: string; paymentMode: PaymentMode }>
        ) => {
            const inv = state.invoices.find((i) => i.id === action.payload.invoiceId);
            if (inv) {
                inv.status = 'PAID';
                inv.paymentMode = action.payload.paymentMode;
                inv.paidAt = new Date().toISOString().split('T')[0];
            }
        },
        createManualInvoice: (
            state,
            action: PayloadAction<Omit<AdminInvoiceItem, 'id' | 'status'>>
        ) => {
            state.invoices.unshift({
                ...action.payload,
                id: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
                status: 'PENDING',
            });
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAdminInvoicesThunk.pending, (state) => {
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAdminInvoicesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.invoices = action.payload;
            })
            .addCase(fetchAdminInvoicesThunk.rejected, (state) => {
                state.loading = false;
                state.error = 'Could not load invoices.';
            });
    },
});

export const { markInvoicePaid, createManualInvoice } = adminInvoicesSlice.actions;
export default adminInvoicesSlice.reducer;