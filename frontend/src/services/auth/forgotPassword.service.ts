// src/services/auth/forgotPassword.service.ts
import { api } from '../api';
import type {
    ResetPasswordWithOtpPayload,
    SendForgotPasswordOtpData,
    SendForgotPasswordOtpPayload,
    VerifyForgotPasswordOtpData,
    VerifyForgotPasswordOtpPayload,
} from '../../types/forgotPassword.types';

// Step 1: Send 6-digit OTP to registered email
export const sendForgotPasswordOtpApi = async (
    payload: SendForgotPasswordOtpPayload
): Promise<{
    success: boolean;
    message: string;
    data: SendForgotPasswordOtpData;
}> => {
    const { data } = await api.post<{
        success: boolean;
        message: string;
        data: SendForgotPasswordOtpData;
    }>('/auth/forgot-password/send-otp', payload);

    return data;
};

// Step 2: Verify OTP and receive one-time resetToken
export const verifyForgotPasswordOtpApi = async (
    payload: VerifyForgotPasswordOtpPayload
): Promise<{
    success: boolean;
    message: string;
    data: VerifyForgotPasswordOtpData;
}> => {
    const { data } = await api.post<{
        success: boolean;
        message: string;
        data: VerifyForgotPasswordOtpData;
    }>('/auth/forgot-password/verify-otp', payload);

    return data;
};

// Step 3: Set new password using verified resetToken
export const resetPasswordWithOtpApi = async (
    payload: ResetPasswordWithOtpPayload
): Promise<{
    success: boolean;
    message: string;
}> => {
    const { data } = await api.post<{
        success: boolean;
        message: string;
    }>('/auth/forgot-password/reset-password', payload);

    return data;
};