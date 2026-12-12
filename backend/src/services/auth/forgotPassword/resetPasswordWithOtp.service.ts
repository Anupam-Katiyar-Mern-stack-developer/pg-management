// src/services/auth/forgotPassword/resetPasswordWithOtp.service.ts
import bcrypt from 'bcryptjs';
import pool from '../../../config/db.js';
import type { ResetPasswordWithOtpInput } from '../../../types/forgotPassword.types.js';

export const resetPasswordWithOtpService = async (
    input: ResetPasswordWithOtpInput
): Promise<void> => {
    const email = input.email?.trim().toLowerCase();
    const resetToken = input.resetToken?.trim();
    const newPassword = input.newPassword;

    if (!email || !resetToken || !newPassword) {
        throw {
            statusCode: 400,
            message: 'Email, verified reset token aur new password required hain.',
        };
    }

    if (newPassword.length < 6) {
        throw {
            statusCode: 400,
            message: 'New password kam se kam 6 characters ka hona chahiye.',
        };
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const tokenRes = await client.query<{
            id: number;
            user_id: number;
            is_verified: boolean;
            is_expired: boolean;
        }>(
            `SELECT
                id,
                user_id,
                is_verified,
                (expires_at < CURRENT_TIMESTAMP) AS is_expired
             FROM password_reset_otps
             WHERE LOWER(email) = $1
               AND reset_token = $2
             LIMIT 1`,
            [email, resetToken]
        );

        if (tokenRes.rows.length === 0) {
            throw {
                statusCode: 401,
                message: 'Invalid reset session. Kripya OTP verification dobara karein.',
            };
        }

        const record = tokenRes.rows[0];

        if (!record.is_verified) {
            throw {
                statusCode: 403,
                message: 'Pehle OTP verify karein.',
            };
        }

        if (record.is_expired) {
            await client.query(`DELETE FROM password_reset_otps WHERE id = $1`, [
                record.id,
            ]);
            throw {
                statusCode: 400,
                message: 'Password reset session expire ho gaya hai. Dobara OTP bhejein.',
            };
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 10);

        // Update password in users table (works for SUPER_ADMIN, ADMIN, TENANT)
        const updateUserRes = await client.query(
            `UPDATE users
             SET password_hash = $1
             WHERE id = $2
             RETURNING id`,
            [newPasswordHash, record.user_id]
        );

        if (updateUserRes.rows.length === 0) {
            throw {
                statusCode: 404,
                message: 'User account not found.',
            };
        }

        // Delete used OTP record so token cannot be reused
        await client.query(`DELETE FROM password_reset_otps WHERE user_id = $1`, [
            record.user_id,
        ]);

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};