// src/services/pgAdmin/support/replyAdminSupportTicket.service.ts
import pool from '../../../config/db.js';

export const replyAdminSupportTicketService = async (
    adminId: number,
    ticketId: number,
    message: string
) => {
    const check = await pool.query<{ id: number; status: string }>(
        `SELECT id, status FROM admin_support_tickets WHERE id = $1 AND admin_id = $2`,
        [ticketId, adminId]
    );

    const ticket = check.rows[0];
    if (!ticket) {
        throw { statusCode: 404, message: 'Support ticket not found.' };
    }

    const msgRes = await pool.query<{
        id: number;
        sender_id: number;
        sender_role: 'ADMIN';
        message: string;
        created_at: Date;
    }>(
        `INSERT INTO admin_support_messages (ticket_id, sender_id, sender_role, message)
         VALUES ($1, $2, 'ADMIN', $3)
         RETURNING id, sender_id, sender_role, message, created_at`,
        [ticketId, adminId, message.trim()]
    );

    // Agar ticket RESOLVED/CLOSED tha aur admin ne reply kiya toh wapas OPEN kar do
    await pool.query(
        `UPDATE admin_support_tickets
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