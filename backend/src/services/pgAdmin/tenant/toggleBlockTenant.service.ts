// src/services/pgAdmin/tenant/toggleBlockTenant.service.ts
import pool from '../../../config/db.js';
import type { ToggleBlockTenantResult } from '../../../types/pgAdminTenant.types.js';

export const toggleBlockTenantService = async (
    adminId: number,
    tenantId: number,
    explicitBlockState?: boolean
): Promise<ToggleBlockTenantResult> => {
    // 1. Verify karo ki tenant isi PG Admin ka hai
    const checkRes = await pool.query<{
        id: number;
        user_id: number;
        is_blocked: boolean;
    }>(
        `SELECT tp.id, tp.user_id, u.is_blocked
         FROM tenant_profiles tp
         INNER JOIN users u ON tp.user_id = u.id
         WHERE tp.id = $1 AND tp.admin_id = $2 AND u.role = 'TENANT'`,
        [tenantId, adminId]
    );

    if (checkRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant not found or you do not have permission to modify this tenant.',
        };
    }

    const tenant = checkRes.rows[0];
    const nextIsBlocked =
        typeof explicitBlockState === 'boolean'
            ? explicitBlockState
            : !tenant.is_blocked;
    const nextIsActive = !nextIsBlocked;

    // 2. users table update karo
    const updateRes = await pool.query<{
        id: number;
        is_blocked: boolean;
        is_active: boolean;
    }>(
        `UPDATE users
         SET is_blocked = $1,
             is_active = $2
         WHERE id = $3
         RETURNING id, is_blocked, is_active`,
        [nextIsBlocked, nextIsActive, tenant.user_id]
    );

    const updated = updateRes.rows[0];

    return {
        tenantId: String(tenant.id),
        userId: String(updated.id),
        isBlocked: updated.is_blocked,
        isActive: updated.is_active,
        status: updated.is_blocked ? 'BLOCKED' : 'ACTIVE',
    };
};