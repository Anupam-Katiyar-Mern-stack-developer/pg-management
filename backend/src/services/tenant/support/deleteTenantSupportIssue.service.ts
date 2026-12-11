// src/services/tenant/support/deleteTenantSupportIssue.service.ts
import pool from '../../../config/db.js';

export const deleteTenantSupportIssueService = async (
    tenantUserId: number,
    issueId: number
): Promise<{ issueId: string }> => {
    const checkRes = await pool.query<{
        id: number;
        status: string;
    }>(
        `SELECT ti.id, ti.status
         FROM tenant_issues ti
         INNER JOIN tenant_profiles tp ON ti.tenant_id = tp.id
         WHERE ti.id = $1 AND tp.user_id = $2
         LIMIT 1`,
        [issueId, tenantUserId]
    );

    if (checkRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Support ticket not found.',
        };
    }

    if (checkRes.rows[0].status !== 'OPEN') {
        throw {
            statusCode: 400,
            message: 'Only OPEN tickets can be cancelled. This ticket is already being processed or resolved.',
        };
    }

    await pool.query(`DELETE FROM tenant_issues WHERE id = $1`, [issueId]);

    return { issueId: String(issueId) };
};