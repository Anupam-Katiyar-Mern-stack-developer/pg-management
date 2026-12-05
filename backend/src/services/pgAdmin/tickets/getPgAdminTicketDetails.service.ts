// src/services/pgAdmin/tickets/getPgAdminTicketDetails.service.ts
import  pool  from '../../../config/db.js';
import type { TenantTicketDetails } from '../../../types/tenantTickets.types.js';

export const getPgAdminTicketDetailsService = async (
    adminId: number,
    ticketId: number
): Promise<TenantTicketDetails> => {
    const ticketRes = await pool.query(
        `SELECT
            t.*,
            u.login_id AS tenant_login_id,
            u.name AS tenant_name,
            u.email AS tenant_email,
            u.phone AS tenant_phone,
            pg.name AS pg_name,
            rm.room_number,
            tp.bed_label
         FROM tenant_tickets t
         INNER JOIN users u ON t.tenant_id = u.id
         LEFT JOIN tenant_profiles tp ON u.id = tp.user_id
         LEFT JOIN pg_properties pg ON t.property_id = pg.id
         LEFT JOIN pg_rooms rm ON t.room_id = rm.id
         WHERE t.id = $1 AND t.admin_id = $2`,
        [ticketId, adminId]
    );

    const row = ticketRes.rows[0];
    if (!row) {
        throw { statusCode: 404, message: 'Tenant ticket not found.' };
    }

    const msgRes = await pool.query<{
        id: number;
        sender_id: number;
        sender_name: string;
        sender_role: 'TENANT' | 'ADMIN';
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
         FROM tenant_ticket_messages m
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
        tenant: {
            id: String(row.tenant_id),
            loginId: row.tenant_login_id,
            name: row.tenant_name,
            email: row.tenant_email,
            phone: row.tenant_phone,
        },
        stayInfo: {
            pgName: row.pg_name,
            roomNumber: row.room_number,
            bedLabel: row.bed_label,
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