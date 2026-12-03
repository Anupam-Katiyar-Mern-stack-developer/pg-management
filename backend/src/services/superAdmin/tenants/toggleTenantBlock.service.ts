// src/services/superAdmin/tenants/toggleTenantBlock.service.ts
import  pool  from '../../../config/db.js';

export const toggleTenantBlockService = async (
    tenantId: number,
    isBlocked: boolean
) => {
    const result = await pool.query<{
        id: number;
        name: string;
        email: string;
        is_blocked: boolean;
    }>(
        `UPDATE users
         SET is_blocked = $1
         WHERE id = $2 AND role = 'TENANT'
         RETURNING id, name, email, is_blocked`,
        [isBlocked, tenantId]
    );

    const tenant = result.rows[0];
    if (!tenant) {
        throw { statusCode: 404, message: 'Tenant not found.' };
    }

    // Block karne par tenant ka active session turant revoke karo
    if (isBlocked) {
        await pool.query('DELETE FROM user_sessions WHERE user_id = $1', [tenantId]);
    }

    return {
        id: String(tenant.id),
        name: tenant.name,
        email: tenant.email,
        isBlocked: tenant.is_blocked,
    };
};