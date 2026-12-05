// src/services/superAdmin/support/updateSuperAdminSupportStatus.service.ts
import  pool  from '../../../config/db.js';
import type { SupportTicketStatus } from '../../../types/adminSupport.types.js';

export const updateSuperAdminSupportStatusService = async (
    ticketId: number,
    status: SupportTicketStatus
) => {
    const result = await pool.query<{ id: number; status: SupportTicketStatus }>(
        `UPDATE admin_support_tickets
         SET status = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING id, status`,
        [status, ticketId]
    );

    const row = result.rows[0];
    if (!row) {
        throw { statusCode: 404, message: 'Admin support ticket not found.' };
    }

    return { id: String(row.id), status: row.status };
};