// src/services/tenant/profile/updateTenantProfile.service.ts
import pool from '../../../config/db.js';
import type { UpdateTenantProfileInput } from '../../../types/tenantProfile.types.js';

export const updateTenantProfileService = async (
    tenantUserId: number,
    input: UpdateTenantProfileInput
) => {
    const trimmedName = input.name?.trim();
    const trimmedEmail = input.email?.trim().toLowerCase();
    const trimmedPhone = input.phone?.trim();

    if (!trimmedName && !trimmedEmail && !trimmedPhone) {
        throw {
            statusCode: 400,
            message: 'Please provide name, email, or phone number to update.',
        };
    }

    if (trimmedEmail) {
        const dupEmail = await pool.query<{ id: number }>(
            `SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2 LIMIT 1`,
            [trimmedEmail, tenantUserId]
        );
        if (dupEmail.rows.length > 0) {
            throw {
                statusCode: 409,
                message: 'This email is already registered with another account.',
            };
        }
    }

    if (trimmedPhone) {
        const dupPhone = await pool.query<{ id: number }>(
            `SELECT id FROM users WHERE phone = $1 AND id <> $2 LIMIT 1`,
            [trimmedPhone, tenantUserId]
        );
        if (dupPhone.rows.length > 0) {
            throw {
                statusCode: 409,
                message: 'This phone number is already registered with another account.',
            };
        }
    }

    const { rows } = await pool.query<{
        id: number;
        login_id: string;
        name: string;
        email: string;
        phone: string;
    }>(
        `UPDATE users
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             phone = COALESCE($3, phone)
         WHERE id = $4 AND role = 'TENANT'
         RETURNING id, login_id, name, email, phone`,
        [
            trimmedName || null,
            trimmedEmail || null,
            trimmedPhone || null,
            tenantUserId,
        ]
    );

    if (rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant account not found or unauthorized.',
        };
    }

    const updated = rows[0];

    return {
        userId: String(updated.id),
        loginId: updated.login_id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
    };
};