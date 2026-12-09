// src/services/superAdmin/profile/changeSuperAdminPassword.service.ts
import bcrypt from 'bcryptjs';
import pool from '../../../config/db.js';
import type { ChangeSuperAdminPasswordInput } from '../../../types/superAdminProfile.types.js';

export const changeSuperAdminPasswordService = async (
    superAdminId: number,
    input: ChangeSuperAdminPasswordInput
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
            message: 'New password must be different from your current password.',
        };
    }

    const userRes = await pool.query<{ password_hash: string }>(
        `SELECT password_hash
         FROM users
         WHERE id = $1 AND role = 'SUPER_ADMIN'
         LIMIT 1`,
        [superAdminId]
    );

    if (userRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Super Admin account not found.',
        };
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

    const newPasswordHash = await bcrypt.hash(input.newPassword, 10);

    await pool.query(
        `UPDATE users
         SET password_hash = $1
         WHERE id = $2 AND role = 'SUPER_ADMIN'`,
        [newPasswordHash, superAdminId]
    );
};