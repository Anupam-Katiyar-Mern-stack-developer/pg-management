// src/store/slices/pgDetailsSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    fetchPGDetailsByIdApi,
    sendPGVisitRequestApi,
    type PublicPGDetail,
    type SendVisitRequestPayload,
} from '../../../services/public/publicPg.service';

interface PGDetailsState {
    pg: PublicPGDetail | null;
    loading: boolean;
    error: string | null;
    requestSubmitting: boolean;
    requestSuccess: boolean;
    requestError: string | null;
}

const initialState: PGDetailsState = {
    pg: null,
    loading: false,
    error: null,
    requestSubmitting: false,
    requestSuccess: false,
    requestError: null,
};

export const fetchPGDetailsThunk = createAsyncThunk<
    PublicPGDetail,
    string,
    { rejectValue: string }
>('pgDetails/fetchById', async (pgId, { rejectWithValue }) => {
    try {
        return await fetchPGDetailsByIdApi(pgId);
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'PG details load karne me error aaya.'
        );
    }
});

export const sendVisitRequestThunk = createAsyncThunk<
    string,
    SendVisitRequestPayload,
    { rejectValue: string }
>('pgDetails/sendVisitRequest', async (payload, { rejectWithValue }) => {
    try {
        const res = await sendPGVisitRequestApi(payload);
        return res.message;
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Visit request send nahi ho payi.'
        );
    }
});

const pgDetailsSlice = createSlice({
    name: 'pgDetails',
    initialState,
    reducers: {
        clearPGDetails: (state) => {
            state.pg = null;
            state.error = null;
        },
        resetVisitRequestState: (state) => {
            state.requestSubmitting = false;
            state.requestSuccess = false;
            state.requestError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPGDetailsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPGDetailsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.pg = action.payload;
            })
            .addCase(fetchPGDetailsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Unable to load PG details.';
            })
            .addCase(sendVisitRequestThunk.pending, (state) => {
                state.requestSubmitting = true;
                state.requestSuccess = false;
                state.requestError = null;
            })
            .addCase(sendVisitRequestThunk.fulfilled, (state) => {
                state.requestSubmitting = false;
                state.requestSuccess = true;
            })
            .addCase(sendVisitRequestThunk.rejected, (state, action) => {
                state.requestSubmitting = false;
                state.requestError =
                    action.payload || 'Failed to send visit request.';
            });
    },
});

export const { clearPGDetails, resetVisitRequestState } = pgDetailsSlice.actions;
export default pgDetailsSlice.reducer;