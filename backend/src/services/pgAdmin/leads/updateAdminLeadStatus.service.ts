// src/services/admin/leads/updateAdminLeadStatus.service.ts
import pool from '../../../config/db.js';
import type { AdminLeadStatus } from '../../../types/adminLeads.types.js';

const VALID_STATUSES: AdminLeadStatus[] = [
    'PENDING',
    'CONTACTED',
    'VISITED',
    'CONVERTED',
    'CLOSED',
];

export const updateAdminLeadStatusService = async (
    adminUserId: number,
    leadId: number,
    status?: string
): Promise<{
    id: string;
    status: AdminLeadStatus;
}> => {
    const nextStatus = status?.trim().toUpperCase() as
        | AdminLeadStatus
        | undefined;

    if (!nextStatus || !VALID_STATUSES.includes(nextStatus)) {
        throw {
            statusCode: 400,
            message:
                'Valid status required: PENDING, CONTACTED, VISITED, CONVERTED, or CLOSED.',
        };
    }

    const updateRes = await pool.query<{
        id: number;
        status: AdminLeadStatus;
    }>(
        `UPDATE pg_visit_requests
         SET status = $1
         WHERE id = $2 AND admin_id = $3
         RETURNING id, status`,
        [nextStatus, leadId, adminUserId]
    );

    if (updateRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Lead not found or unauthorized access.',
        };
    }

    return {
        id: String(updateRes.rows[0].id),
        status: updateRes.rows[0].status,
    };
};