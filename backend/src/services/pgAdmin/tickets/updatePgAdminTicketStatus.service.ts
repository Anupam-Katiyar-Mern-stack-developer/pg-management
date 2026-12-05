// src/services/pgAdmin/tickets/updatePgAdminTicketStatus.service.ts
import  pool  from '../../../config/db.js';
import type { TicketStatus } from '../../../types/tenantTickets.types.js';

export const updatePgAdminTicketStatusService = async (
    adminId: number,
    ticketId: number,
    status: TicketStatus
) => {
    const result = await pool.query<{ id: number; status: TicketStatus }>(
        `UPDATE tenant_tickets
         SET status = $1, updated_at = NOW()
         WHERE id = $2 AND admin_id = $3
         RETURNING id, status`,
        [status, ticketId, adminId]
    );

    const row = result.rows[0];
    if (!row) {
        throw { statusCode: 404, message: 'Tenant ticket not found.' };
    }

    return { id: String(row.id), status: row.status };
};