// src/services/superAdmin/support/replySuperAdminSupportTicket.service.ts
import  pool  from '../../../config/db.js';
import type { SupportTicketStatus } from '../../../types/adminSupport.types.js';

export const replySuperAdminSupportTicketService = async (
    superAdminId: number,
    ticketId: number,
    message: string,
    nextStatus?: SupportTicketStatus
) => {
    const check = await pool.query<{ id: number }>(
        `SELECT id FROM admin_support_tickets WHERE id = $1`,
        [ticketId]
    );

    if (check.rows.length === 0) {
        throw { statusCode: 404, message: 'Admin support ticket not found.' };
    }

    const msgRes = await pool.query<{
        id: number;
        sender_id: number;
        sender_role: 'SUPER_ADMIN';
        message: string;
        created_at: Date;
    }>(
        `INSERT INTO admin_support_messages (ticket_id, sender_id, sender_role, message)
         VALUES ($1, $2, 'SUPER_ADMIN', $3)
         RETURNING id, sender_id, sender_role, message, created_at`,
        [ticketId, superAdminId, message.trim()]
    );

    await pool.query(
        `UPDATE admin_support_tickets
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