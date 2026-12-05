// src/services/pgAdmin/support/getMyAdminSupportTickets.service.ts
import  pool  from '../../../config/db.js';
import type {
    AdminSupportTicketItem,
    SupportPriority,
    SupportTicketStatus,
} from '../../../types/adminSupport.types.js';

interface JoinedRow {
    id: number;
    ticket_number: string;
    category: string;
    priority: SupportPriority;
    subject: string;
    description: string;
    status: SupportTicketStatus;
    created_at: Date;
    updated_at: Date;
    admin_id: number;
    admin_name: string;
    admin_email: string;
    admin_phone: string | null;
    messages_count: string;
}

export const getMyAdminSupportTicketsService = async (
    adminId: number
): Promise<AdminSupportTicketItem[]> => {
    const result = await pool.query<JoinedRow>(
        `SELECT
            t.id,
            t.ticket_number,
            t.category,
            t.priority,
            t.subject,
            t.description,
            t.status,
            t.created_at,
            t.updated_at,
            u.id AS admin_id,
            u.name AS admin_name,
            u.email AS admin_email,
            u.phone AS admin_phone,
            COUNT(m.id)::text AS messages_count
         FROM admin_support_tickets t
         INNER JOIN users u ON t.admin_id = u.id
         LEFT JOIN admin_support_messages m ON t.id = m.ticket_id
         WHERE t.admin_id = $1
         GROUP BY t.id, u.id
         ORDER BY t.updated_at DESC`,
        [adminId]
    );

    return result.rows.map((row) => ({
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
        messagesCount: Number(row.messages_count || 0),
    }));
};