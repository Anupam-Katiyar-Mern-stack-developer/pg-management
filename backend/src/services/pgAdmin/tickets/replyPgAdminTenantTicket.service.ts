// src/services/pgAdmin/tickets/replyPgAdminTenantTicket.service.ts
import  pool  from '../../../config/db.js';
import type { TicketStatus } from '../../../types/tenantTickets.types.js';

export const replyPgAdminTenantTicketService = async (
    adminId: number,
    ticketId: number,
    message: string,
    nextStatus?: TicketStatus
) => {
    const check = await pool.query<{ id: number }>(
        `SELECT id FROM tenant_tickets WHERE id = $1 AND admin_id = $2`,
        [ticketId, adminId]
    );

    if (check.rows.length === 0) {
        throw { statusCode: 404, message: 'Tenant ticket not found.' };
    }

    const msgRes = await pool.query<{
        id: number;
        sender_id: number;
        sender_role: 'ADMIN';
        message: string;
        created_at: Date;
    }>(
        `INSERT INTO tenant_ticket_messages (ticket_id, sender_id, sender_role, message)
         VALUES ($1, $2, 'ADMIN', $3)
         RETURNING id, sender_id, sender_role, message, created_at`,
        [ticketId, adminId, message.trim()]
    );

    await pool.query(
        `UPDATE tenant_tickets
         SET status = COALESCE($1, CASE WHEN status = 'OPEN' THEN 'IN_PROGRESS' ELSE status END),
             updated_at = NOW()
         WHERE id = $2`,
        [nextStatus || null, ticketId]
    );

    const row = msgRes.rows[0];
    return {
        id: String(row.id),
        senderId: String(row.sender_id),
        senderRole: row.sender_role,
        message: row.message,
        createdAt: row.created_at.toISOString(),
    };
};