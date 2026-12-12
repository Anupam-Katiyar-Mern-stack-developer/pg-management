// src/services/tenant/profile/changeTenantPassword.service.ts
import bcrypt from 'bcryptjs';
import pool from '../../../config/db.js';
import type { ChangeTenantPasswordInput } from '../../../types/tenantProfile.types.js';

export const changeTenantPasswordService = async (
    tenantUserId: number,
    input: ChangeTenantPasswordInput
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
         WHERE id = $1 AND role = 'TENANT'
         LIMIT 1`,
        [tenantUserId]
    );

    if (userRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant account not found.',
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

    const newHash = await bcrypt.hash(input.newPassword, 10);

    await pool.query(
        `UPDATE users
         SET password_hash = $1
         WHERE id = $2 AND role = 'TENANT'`,
        [newHash, tenantUserId]
    );
};