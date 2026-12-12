// src/types/forgotPassword.types.ts
export interface SendForgotPasswordOtpInput {
    email: string;
}

export interface SendForgotPasswordOtpResult {
    email: string;
    expiresInMinutes: number;
}

export interface VerifyForgotPasswordOtpInput {
    email: string;
    otp: string;
}

export interface VerifyForgotPasswordOtpResult {
    email: string;
    resetToken: string;
    expiresInMinutes: number;
}

export interface ResetPasswordWithOtpInput {
    email: string;
    resetToken: string;
    newPassword: string;
}