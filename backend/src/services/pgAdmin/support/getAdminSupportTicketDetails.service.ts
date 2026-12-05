// src/services/pgAdmin/support/getAdminSupportTicketDetails.service.ts
import  pool  from '../../../config/db.js';
import type { AdminSupportTicketDetails } from '../../../types/adminSupport.types.js';

export const getAdminSupportTicketDetailsService = async (
    adminId: number,
    ticketId: number
): Promise<AdminSupportTicketDetails> => {
    const ticketRes = await pool.query(
        `SELECT
            t.*,
            u.name AS admin_name,
            u.email AS admin_email,
            u.phone AS admin_phone
         FROM admin_support_tickets t
         INNER JOIN users u ON t.admin_id = u.id
         WHERE t.id = $1 AND t.admin_id = $2`,
        [ticketId, adminId]
    );

    const row = ticketRes.rows[0];
    if (!row) {
        throw { statusCode: 404, message: 'Support ticket not found.' };
    }

    const msgRes = await pool.query<{
        id: number;
        sender_id: number;
        sender_name: string;
        sender_role: 'ADMIN' | 'SUPER_ADMIN';
        message: string;
        created_at: Date;
    }>(
        `SELECT
            m.id,
            m.sender_id,
            u.name AS sender_name,
            m.sender_role,
            m.message,
            m.created_at
         FROM admin_support_messages m
         INNER JOIN users u ON m.sender_id = u.id
         WHERE m.ticket_id = $1
         ORDER BY m.created_at ASC`,
        [ticketId]
    );

    return {
        id: String(row.id),
        ticketNumber: row.ticket_number,
        category: row.category,
        priority: row.priority,
        subject: row.subject,
        description: row.description,
        status: row.status,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
        admin: {
            id: String(row.admin_id),
            name: row.admin_name,
            email: row.admin_email,
            phone: row.admin_phone,
        },
        messagesCount: msgRes.rows.length,
        messages: msgRes.rows.map((m) => ({
            id: String(m.id),
            senderId: String(m.sender_id),
            senderName: m.sender_name,
            senderRole: m.sender_role,
            message: m.message,
            createdAt: m.created_at.toISOString(),
        })),
    };
};