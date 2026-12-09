// src/services/superAdmin/profile/updateSuperAdminProfile.service.ts
import pool from '../../../config/db.js';
import type {
    SuperAdminProfileData,
    UpdateSuperAdminProfileInput,
} from '../../../types/superAdminProfile.types.js';

export const updateSuperAdminProfileService = async (
    superAdminId: number,
    input: UpdateSuperAdminProfileInput
): Promise<SuperAdminProfileData> => {
    const trimmedName = input.name?.trim();
    const trimmedEmail = input.email?.trim().toLowerCase();
    const trimmedPhone = input.phone?.trim();

    if (!trimmedName && !trimmedEmail && !trimmedPhone) {
        throw {
            statusCode: 400,
            message: 'Please provide name, email, or phone number to update.',
        };
    }

    // Check duplicate email across other accounts
    if (trimmedEmail) {
        const dupEmail = await pool.query<{ id: number }>(
            `SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2 LIMIT 1`,
            [trimmedEmail, superAdminId]
        );
        if (dupEmail.rows.length > 0) {
            throw {
                statusCode: 409,
                message: 'This email is already registered with another account.',
            };
        }
    }

    // Check duplicate phone across other accounts
    if (trimmedPhone) {
        const dupPhone = await pool.query<{ id: number }>(
            `SELECT id FROM users WHERE phone = $1 AND id <> $2 LIMIT 1`,
            [trimmedPhone, superAdminId]
        );
        if (dupPhone.rows.length > 0) {
            throw {
                statusCode: 409,
                message: 'This phone number is already registered with another account.',
            };
        }
    }

    // Strictly update only the logged-in SUPER_ADMIN record
    const { rows } = await pool.query<{
        id: number;
        login_id: string;
        name: string;
        email: string;
        phone: string;
        role: string;
        is_active: boolean;
        approval_status: string;
        created_at: Date;
    }>(
        `UPDATE users
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             phone = COALESCE($3, phone)
         WHERE id = $4 AND role = 'SUPER_ADMIN'
         RETURNING id, login_id, name, email, phone, role,
                   is_active, approval_status, created_at`,
        [
            trimmedName || null,
            trimmedEmail || null,
            trimmedPhone || null,
            superAdminId,
        ]
    );

    if (rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Super Admin account not found or unauthorized.',
        };
    }

    const updated = rows[0];

    return {
        id: String(updated.id),
        loginId: updated.login_id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        isActive: Boolean(updated.is_active),
        approvalStatus: updated.approval_status || 'APPROVED',
        createdAt: updated.created_at.toISOString(),
    };
};