// src/routes/auth/forgotPassword.routes.ts
import { Router } from 'express';
import {
    sendForgotPasswordOtpController,
    verifyForgotPasswordOtpController,
    resetPasswordWithOtpController,
} from '../../controllers/auth/forgotPassword/forgotPassword.controller.js';

const router = Router();

// Step 1: Enter email -> Find user & send 6-digit OTP
router.post('/send-otp', sendForgotPasswordOtpController);

// Step 2: Enter email + OTP -> Verify OTP & get resetToken
router.post('/verify-otp', verifyForgotPasswordOtpController);

// Step 3: Enter email + resetToken + newPassword -> Update password
router.post('/reset-password', resetPasswordWithOtpController);

export default router;