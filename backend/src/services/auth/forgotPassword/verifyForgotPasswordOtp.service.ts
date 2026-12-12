// src/services/auth/forgotPassword/verifyForgotPasswordOtp.service.ts
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import pool from '../../../config/db.js';
import type {
    VerifyForgotPasswordOtpInput,
    VerifyForgotPasswordOtpResult,
} from '../../../types/forgotPassword.types.js';

const MAX_OTP_ATTEMPTS = 5;
const RESET_WINDOW_MINUTES = 10;

export const verifyForgotPasswordOtpService = async (
    input: VerifyForgotPasswordOtpInput
): Promise<VerifyForgotPasswordOtpResult> => {
    const email = input.email?.trim().toLowerCase();
    const otp = input.otp?.trim();

    if (!email || !otp) {
        throw {
            statusCode: 400,
            message: 'Email aur 6-digit OTP dono required hain.',
        };
    }

    const otpRes = await pool.query<{
        id: number;
        user_id: number;
        email: string;
        otp_hash: string;
        attempts: number;
        is_expired: boolean;
    }>(
        `SELECT
            id,
            user_id,
            email,
            otp_hash,
            attempts,
            (expires_at < CURRENT_TIMESTAMP) AS is_expired
         FROM password_reset_otps
         WHERE LOWER(email) = $1
         ORDER BY created_at DESC
         LIMIT 1`,
        [email]
    );

    if (otpRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'OTP request nahi mili. Pehle apna email daal kar OTP bhejein.',
        };
    }

    const record = otpRes.rows[0];

    if (record.is_expired) {
        await pool.query(`DELETE FROM password_reset_otps WHERE id = $1`, [
            record.id,
        ]);
        throw {
            statusCode: 400,
            message: 'OTP expire ho chuka hai. Kripya naya OTP request karein.',
        };
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
        await pool.query(`DELETE FROM password_reset_otps WHERE id = $1`, [
            record.id,
        ]);
        throw {
            statusCode: 429,
            message: 'Bahut zyada galat OTP attempts. Kripya naya OTP generate karein.',
        };
    }

    const isOtpValid = await bcrypt.compare(otp, record.otp_hash);

    if (!isOtpValid) {
        const nextAttempts = record.attempts + 1;
        await pool.query(
            `UPDATE password_reset_otps SET attempts = $1 WHERE id = $2`,
            [nextAttempts, record.id]
        );

        const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
        throw {
            statusCode: 401,
            message:
                remaining > 0
                    ? `Galat OTP hai. ${remaining} attempt(s) bache hain.`
                    : 'Galat OTP. Maximum attempts poore ho gaye, naya OTP bhejein.',
        };
    }

    // OTP verified -> Generate one-time resetToken for Step 3 (New Password)
    const resetToken = crypto.randomBytes(32).toString('hex');

    await pool.query(
        `UPDATE password_reset_otps
         SET is_verified = TRUE,
             reset_token = $1,
             expires_at = CURRENT_TIMESTAMP + ($2 || ' minutes')::interval
         WHERE id = $3`,
        [resetToken, String(RESET_WINDOW_MINUTES), record.id]
    );

    return {
        email: record.email,
        resetToken,
        expiresInMinutes: RESET_WINDOW_MINUTES,
    };
};