// src/services/tenant/tickets/replyTenantTicket.service.ts
import  pool  from '../../../config/db.js';

export const replyTenantTicketService = async (
    tenantId: number,
    ticketId: number,
    message: string
) => {
    const check = await pool.query<{ id: number }>(
        `SELECT id FROM tenant_tickets WHERE id = $1 AND tenant_id = $2`,
        [ticketId, tenantId]
    );

    if (check.rows.length === 0) {
        throw { statusCode: 404, message: 'Ticket not found.' };
    }

    const msgRes = await pool.query<{
        id: number;
        sender_id: number;
        sender_role: 'TENANT';
        message: string;
        created_at: Date;
    }>(
        `INSERT INTO tenant_ticket_messages (ticket_id, sender_id, sender_role, message)
         VALUES ($1, $2, 'TENANT', $3)
         RETURNING id, sender_id, sender_role, message, created_at`,
        [ticketId, tenantId, message.trim()]
    );

    await pool.query(
        `UPDATE tenant_tickets
         SET status = CASE WHEN status IN ('RESOLVED', 'CLOSED') THEN 'OPEN' ELSE status END,
             updated_at = NOW()
         WHERE id = $1`,
        [ticketId]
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