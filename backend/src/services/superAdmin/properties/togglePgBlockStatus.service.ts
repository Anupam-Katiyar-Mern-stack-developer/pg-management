// src/services/superAdmin/properties/togglePgBlockStatus.service.ts
import  pool  from '../../../config/db.js';

export const togglePgBlockStatusService = async (
    propertyId: number,
    isBlocked: boolean,
    reason?: string
) => {
    const query = isBlocked
        ? `UPDATE pg_properties
           SET is_blocked = TRUE,
               is_active = FALSE,
               block_reason = $1,
               blocked_at = NOW()
           WHERE id = $2
           RETURNING id, name, is_active, is_blocked, block_reason, blocked_at`
        : `UPDATE pg_properties
           SET is_blocked = FALSE,
               is_active = TRUE,
               block_reason = NULL,
               blocked_at = NULL
           WHERE id = $1
           RETURNING id, name, is_active, is_blocked, block_reason, blocked_at`;

    const params = isBlocked
        ? [reason?.trim() || 'Blocked due to repeated facility complaints.', propertyId]
        : [propertyId];

    const result = await pool.query<{
        id: number;
        name: string;
        is_active: boolean;
        is_blocked: boolean;
        block_reason: string | null;
        blocked_at: Date | null;
    }>(query, params);

    const row = result.rows[0];
    if (!row) {
        throw { statusCode: 404, message: 'PG property not found.' };
    }

    return {
        id: String(row.id),
        name: row.name,
        isActive: row.is_active,
        isBlocked: row.is_blocked,
        blockReason: row.block_reason,
        blockedAt: row.blocked_at ? row.blocked_at.toISOString() : null,
    };
};