// src/services/pgAdmin/profile/changePgAdminPassword.service.ts
import bcrypt from 'bcryptjs';
import pool from '../../../config/db.js';
import type { ChangePgAdminPasswordInput } from '../../../types/pgAdminProfile.types.js';

export const changePgAdminPasswordService = async (
    adminId: number,
    input: ChangePgAdminPasswordInput
): Promise<void> => {
    if (!input.currentPassword || !input.newPassword) {
        throw {
            statusCode: 400,
            message: 'Current password and new password are required.',
        };
    }

    if (input.newPassword.length < 6) {
        throw {
            statusCode: 400,
            message: 'New password must be at least 6 characters long.',
        };
    }

    if (input.currentPassword === input.newPassword) {
        throw {
            statusCode: 400,
            message: 'New password must be different from current password.',
        };
    }

    const userRes = await pool.query<{ password_hash: string }>(
        `SELECT password_hash FROM users WHERE id = $1 AND role = 'ADMIN' LIMIT 1`,
        [adminId]
    );

    if (userRes.rows.length === 0) {
        throw { statusCode: 404, message: 'PG Admin account not found.' };
    }

    const isMatch = await bcrypt.compare(
        input.currentPassword,
        userRes.rows[0].password_hash
    );

    if (!isMatch) {
        throw {
            statusCode: 401,
            message: 'Current password is incorrect.',
        };
    }

    const newHash = await bcrypt.hash(input.newPassword, 10);

    await pool.query(
        `UPDATE users SET password_hash = $1 WHERE id = $2 AND role = 'ADMIN'`,
        [newHash, adminId]
    );
};