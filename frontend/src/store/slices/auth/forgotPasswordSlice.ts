// src/store/slices/auth/forgotPasswordSlice.ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
    resetPasswordWithOtpApi,
    sendForgotPasswordOtpApi,
    verifyForgotPasswordOtpApi,
} from '../../../services/auth/forgotPassword.service';
import type {
    ForgotPasswordStep,
    ResetPasswordWithOtpPayload,
    SendForgotPasswordOtpData,
    SendForgotPasswordOtpPayload,
    VerifyForgotPasswordOtpData,
    VerifyForgotPasswordOtpPayload,
} from '../../../types/forgotPassword.types';

interface ForgotPasswordState {
    step: ForgotPasswordStep;
    email: string;
    resetToken: string | null;
    expiresInMinutes: number;
    loading: boolean;
    resending: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: ForgotPasswordState = {
    step: 'EMAIL',
    email: '',
    resetToken: null,
    expiresInMinutes: 10,
    loading: false,
    resending: false,
    error: null,
    successMessage: null,
};

// Step 1 Thunk: Send or Resend OTP
export const sendForgotPasswordOtpThunk = createAsyncThunk<
    { message: string; data: SendForgotPasswordOtpData },
    SendForgotPasswordOtpPayload & { isResend?: boolean },
    { rejectValue: string }
>('forgotPassword/sendOtp', async ({ email }, { rejectWithValue }) => {
    try {
        const res = await sendForgotPasswordOtpApi({ email });
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'OTP bhejne me error aaya.'
        );
    }
});

// Step 2 Thunk: Verify OTP
export const verifyForgotPasswordOtpThunk = createAsyncThunk<
    { message: string; data: VerifyForgotPasswordOtpData },
    VerifyForgotPasswordOtpPayload,
    { rejectValue: string }
>('forgotPassword/verifyOtp', async (payload, { rejectWithValue }) => {
    try {
        const res = await verifyForgotPasswordOtpApi(payload);
        return { message: res.message, data: res.data };
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'OTP verification failed.'
        );
    }
});

// Step 3 Thunk: Reset Password
export const resetPasswordWithOtpThunk = createAsyncThunk<
    string,
    ResetPasswordWithOtpPayload,
    { rejectValue: string }
>('forgotPassword/resetPassword', async (payload, { rejectWithValue }) => {
    try {
        const res = await resetPasswordWithOtpApi(payload);
        return res.message;
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Password reset karne me error aaya.'
        );
    }
});

const forgotPasswordSlice = createSlice({
    name: 'forgotPassword',
    initialState,
    reducers: {
        backToEmailStep: (state) => {
            state.step = 'EMAIL';
            state.resetToken = null;
            state.error = null;
            state.successMessage = null;
        },
        clearForgotPasswordFeedback: (state) => {
            state.error = null;
            state.successMessage = null;
        },
        resetForgotPasswordFlow: () => initialState,
    },
    extraReducers: (builder) => {
        // Step 1: Send / Resend OTP
        builder
            .addCase(sendForgotPasswordOtpThunk.pending, (state, action) => {
                if (action.meta.arg.isResend) {
                    state.resending = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
                state.successMessage = null;
            })
            .addCase(sendForgotPasswordOtpThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.resending = false;
                state.email = action.payload.data.email;
                state.expiresInMinutes = action.payload.data.expiresInMinutes;
                state.step = 'OTP';
                state.successMessage = action.payload.message;
            })
            .addCase(sendForgotPasswordOtpThunk.rejected, (state, action) => {
                state.loading = false;
                state.resending = false;
                state.error = action.payload || 'Failed to send OTP.';
            });

        // Step 2: Verify OTP
        builder
            .addCase(verifyForgotPasswordOtpThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(verifyForgotPasswordOtpThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.resetToken = action.payload.data.resetToken;
                state.expiresInMinutes = action.payload.data.expiresInMinutes;
                state.step = 'RESET';
                state.successMessage = action.payload.message;
            })
            .addCase(verifyForgotPasswordOtpThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Invalid OTP.';
            });

        // Step 3: Reset Password
        builder
            .addCase(resetPasswordWithOtpThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.successMessage = null;
            })
            .addCase(resetPasswordWithOtpThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.resetToken = null;
                state.step = 'SUCCESS';
                state.successMessage = action.payload;
            })
            .addCase(resetPasswordWithOtpThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to reset password.';
            });
    },
});

export const {
    backToEmailStep,
    clearForgotPasswordFeedback,
    resetForgotPasswordFlow,
} = forgotPasswordSlice.actions;

export default forgotPasswordSlice.reducer;