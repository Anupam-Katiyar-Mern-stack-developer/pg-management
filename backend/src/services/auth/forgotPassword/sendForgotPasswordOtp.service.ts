// src/services/auth/forgotPassword/sendForgotPasswordOtp.service.ts
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import pool from '../../../config/db.js';
import { sendPasswordResetOtpEmail } from '../../../utils/mailer.util.js';
import type {
    SendForgotPasswordOtpInput,
    SendForgotPasswordOtpResult,
} from '../../../types/forgotPassword.types.js';

const OTP_EXPIRY_MINUTES = 10;

export const sendForgotPasswordOtpService = async (
    input: SendForgotPasswordOtpInput
): Promise<SendForgotPasswordOtpResult> => {
    const email = input.email?.trim().toLowerCase();

    if (!email || !email.includes('@')) {
        throw {
            statusCode: 400,
            message: 'Please enter a valid registered email address.',
        };
    }

    // 1. Find user across all roles (SUPER_ADMIN, ADMIN, TENANT)
    const userRes = await pool.query<{
        id: number;
        login_id: string;
        name: string;
        email: string;
        is_blocked: boolean;
    }>(
        `SELECT id, login_id, name, email, is_blocked
         FROM users
         WHERE LOWER(email) = $1
         LIMIT 1`,
        [email]
    );

    if (userRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Is email address se koi account registered nahi hai.',
        };
    }

    const user = userRes.rows[0];

    if (user.is_blocked) {
        throw {
            statusCode: 403,
            message: 'Aapka account blocked hai. Kripya administrator se sampark karein.',
        };
    }

    // 2. Generate secure 6-digit OTP & hash it
    const rawOtp = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(rawOtp, 10);

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Purane unused OTPs delete karein taaki sirf latest OTP valid rahe
        await client.query(
            `DELETE FROM password_reset_otps WHERE user_id = $1`,
            [user.id]
        );

        await client.query(
            `INSERT INTO password_reset_otps (
                user_id,
                email,
                otp_hash,
                is_verified,
                attempts,
                expires_at
             )
             VALUES ($1, $2, $3, FALSE, 0, CURRENT_TIMESTAMP + ($4 || ' minutes')::interval)`,
            [user.id, user.email.toLowerCase(), otpHash, String(OTP_EXPIRY_MINUTES)]
        );

        // Send OTP email (transaction commit se pehle taaki mail fail hone par rollback ho)
        await sendPasswordResetOtpEmail(
            user.email,
            user.name,
            user.login_id,
            rawOtp
        );

        await client.query('COMMIT');

        return {
            email: user.email,
            expiresInMinutes: OTP_EXPIRY_MINUTES,
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};