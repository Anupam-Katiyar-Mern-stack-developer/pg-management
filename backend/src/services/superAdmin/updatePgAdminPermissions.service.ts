// src/services/superAdmin/updatePgAdminPermissions.service.ts
import  pool  from '../../config/db.js';
import type { AdminPermissions } from '../../types/auth.types.js';
import type { UpdateAdminPermissionsBody } from '../../types/superAdmin.types.js';

export const updatePgAdminPermissionsService = async (
    adminId: number,
    updates: UpdateAdminPermissionsBody
): Promise<AdminPermissions> => {
    // Verify karo ki target user valid PG Admin hai
    const adminCheck = await pool.query<{ id: number }>(
        `SELECT id FROM users WHERE id = $1 AND role = 'ADMIN'`,
        [adminId]
    );

    if (adminCheck.rows.length === 0) {
        throw { statusCode: 404, message: 'PG Admin not found.' };
    }

    // Existing permissions fetch karo taaki partial updates safely merge hon
    const existingRes = await pool.query<AdminPermissions>(
        `SELECT allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment
         FROM admin_permissions
         WHERE admin_id = $1`,
        [adminId]
    );

    const current: AdminPermissions = existingRes.rows[0] ?? {
        allowed_pg_count: 1,
        can_use_invoicing: true,
        can_use_ticketing: true,
        can_use_online_payment: false,
    };

    const merged: AdminPermissions = {
        allowed_pg_count:
            updates.allowed_pg_count !== undefined
                ? updates.allowed_pg_count
                : current.allowed_pg_count,
        can_use_invoicing:
            updates.can_use_invoicing !== undefined
                ? updates.can_use_invoicing
                : current.can_use_invoicing,
        can_use_ticketing:
            updates.can_use_ticketing !== undefined
                ? updates.can_use_ticketing
                : current.can_use_ticketing,
        can_use_online_payment:
            updates.can_use_online_payment !== undefined
                ? updates.can_use_online_payment
                : current.can_use_online_payment,
    };

    const upsertRes = await pool.query<AdminPermissions>(
        `INSERT INTO admin_permissions (
            admin_id, allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment
         )
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (admin_id)
         DO UPDATE SET
            allowed_pg_count = EXCLUDED.allowed_pg_count,
            can_use_invoicing = EXCLUDED.can_use_invoicing,
            can_use_ticketing = EXCLUDED.can_use_ticketing,
            can_use_online_payment = EXCLUDED.can_use_online_payment
         RETURNING allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment`,
        [
            adminId,
            merged.allowed_pg_count,
            merged.can_use_invoicing,
            merged.can_use_ticketing,
            merged.can_use_online_payment,
        ]
    );

    return upsertRes.rows[0];
};