// src/controllers/auth/forgotPassword/forgotPassword.controller.ts
import type { Request, Response } from 'express';
import { sendForgotPasswordOtpService } from '../../../services/auth/forgotPassword/sendForgotPasswordOtp.service.js';
import { verifyForgotPasswordOtpService } from '../../../services/auth/forgotPassword/verifyForgotPasswordOtp.service.js';
import { resetPasswordWithOtpService } from '../../../services/auth/forgotPassword/resetPasswordWithOtp.service.js';

// Step 1: Send OTP to registered email
export const sendForgotPasswordOtpController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const result = await sendForgotPasswordOtpService({
            email: req.body?.email,
        });

        res.status(200).json({
            success: true,
            message: `6-digit OTP aapke email (${result.email}) par bhej diya gaya hai.`,
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Send Forgot Password OTP Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'OTP bhejne me error aaya.',
        });
    }
};

// Step 2: Verify OTP & issue resetToken
export const verifyForgotPasswordOtpController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const result = await verifyForgotPasswordOtpService({
            email: req.body?.email,
            otp: req.body?.otp,
        });

        res.status(200).json({
            success: true,
            message: 'OTP verified! Ab aap apna naya password set kar sakte hain.',
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Verify Forgot Password OTP Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'OTP verification failed.',
        });
    }
};

// Step 3: Create New Password
export const resetPasswordWithOtpController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        await resetPasswordWithOtpService({
            email: req.body?.email,
            resetToken: req.body?.resetToken,
            newPassword: req.body?.newPassword,
        });

        res.status(200).json({
            success: true,
            message: 'Password reset successfully! Ab aap naye password se login kar sakte hain.',
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Reset Password With OTP Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Password reset karne me error aaya.',
        });
    }
};