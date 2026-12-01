// src/store/slices/pgDetailsSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    fetchPGDetailsApi,
    sendVisitRequestApi,
    type ContactAdminPayload,
    type PublicPGDetails,
} from '../../services/pgDetails.service';

interface PGDetailsState {
    pg: PublicPGDetails | null;
    loading: boolean;
    error: string;
    requestSubmitting: boolean;
    requestSuccess: boolean;
    requestError: string;
}

const initialState: PGDetailsState = {
    pg: null,
    loading: false,
    error: '',
    requestSubmitting: false,
    requestSuccess: false,
    requestError: '',
};

export const fetchPGDetailsThunk = createAsyncThunk<PublicPGDetails, string>(
    'pgDetails/fetchById',
    async (pgId) => {
        return await fetchPGDetailsApi(pgId);
    }
);

export const sendVisitRequestThunk = createAsyncThunk<string, ContactAdminPayload>(
    'pgDetails/sendVisitRequest',
    async (payload) => {
        const res = await sendVisitRequestApi(payload);
        return res.message;
    }
);

const pgDetailsSlice = createSlice({
    name: 'pgDetails',
    initialState,
    reducers: {
        resetVisitRequestState: (state) => {
            state.requestSubmitting = false;
            state.requestSuccess = false;
            state.requestError = '';
        },
        clearPGDetails: (state) => {
            state.pg = null;
            state.error = '';
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch PG Details
            .addCase(fetchPGDetailsThunk.pending, (state) => {
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchPGDetailsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.pg = action.payload;
            })
            .addCase(fetchPGDetailsThunk.rejected, (state) => {
                state.loading = false;
                state.error = 'Could not load PG details.';
            })
            // Send Visit Request
            .addCase(sendVisitRequestThunk.pending, (state) => {
                state.requestSubmitting = true;
                state.requestError = '';
                state.requestSuccess = false;
            })
            .addCase(sendVisitRequestThunk.fulfilled, (state) => {
                state.requestSubmitting = false;
                state.requestSuccess = true;
            })
            .addCase(sendVisitRequestThunk.rejected, (state) => {
                state.requestSubmitting = false;
                state.requestError = 'Could not send request. Please try again.';
            });
    },
});

export const { resetVisitRequestState, clearPGDetails } = pgDetailsSlice.actions;
export default pgDetailsSlice.reducer;