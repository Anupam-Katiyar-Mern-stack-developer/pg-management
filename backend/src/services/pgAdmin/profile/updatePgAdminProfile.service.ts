// src/services/pgAdmin/profile/updatePgAdminProfile.service.ts
import pool from '../../../config/db.js';
import type { UpdatePgAdminProfileInput } from '../../../types/pgAdminProfile.types.js';

export const updatePgAdminProfileService = async (
    adminId: number,
    input: UpdatePgAdminProfileInput
) => {
    const trimmedName = input.name?.trim();
    const trimmedPhone = input.phone?.trim();

    if (!trimmedName && !trimmedPhone) {
        throw {
            statusCode: 400,
            message: 'Provide at least name or phone number to update.',
        };
    }

    if (trimmedPhone) {
        const dupPhone = await pool.query<{ id: number }>(
            `SELECT id FROM users WHERE phone = $1 AND id <> $2 LIMIT 1`,
            [trimmedPhone, adminId]
        );
        if (dupPhone.rows.length > 0) {
            throw {
                statusCode: 409,
                message: 'This phone number is already registered with another account.',
            };
        }
    }

    const updateRes = await pool.query<{
        id: number;
        login_id: string;
        name: string;
        email: string;
        phone: string;
    }>(
        `UPDATE users
         SET name = COALESCE($1, name),
             phone = COALESCE($2, phone)
         WHERE id = $3 AND role = 'ADMIN'
         RETURNING id, login_id, name, email, phone`,
        [trimmedName || null, trimmedPhone || null, adminId]
    );

    if (updateRes.rows.length === 0) {
        throw { statusCode: 404, message: 'PG Admin not found.' };
    }

    const row = updateRes.rows[0];
    return {
        id: String(row.id),
        loginId: row.login_id,
        name: row.name,
        email: row.email,
        phone: row.phone,
    };
};