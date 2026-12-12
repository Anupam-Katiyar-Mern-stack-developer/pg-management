// src/types/forgotPassword.types.ts
export type ForgotPasswordStep = 'EMAIL' | 'OTP' | 'RESET' | 'SUCCESS';

export interface SendForgotPasswordOtpPayload {
    email: string;
}

export interface SendForgotPasswordOtpData {
    email: string;
    expiresInMinutes: number;
}

export interface VerifyForgotPasswordOtpPayload {
    email: string;
    otp: string;
}

export interface VerifyForgotPasswordOtpData {
    email: string;
    resetToken: string;
    expiresInMinutes: number;
}

export interface ResetPasswordWithOtpPayload {
    email: string;
    resetToken: string;
    newPassword: string;
}