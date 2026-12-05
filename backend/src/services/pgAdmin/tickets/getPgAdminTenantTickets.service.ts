// src/services/pgAdmin/tickets/getPgAdminTenantTickets.service.ts
import  pool  from '../../../config/db.js';
import type {
    TenantTicketItem,
    TicketPriority,
    TicketStatus,
} from '../../../types/tenantTickets.types.js';

export const getPgAdminTenantTicketsService = async (
    adminId: number,
    filters?: { status?: string; search?: string }
): Promise<TenantTicketItem[]> => {
    const conditions: string[] = [`t.admin_id = $1`];
    const values: unknown[] = [adminId];

    if (filters?.status && filters.status !== 'ALL') {
        values.push(filters.status.toUpperCase());
        conditions.push(`t.status = $${values.length}`);
    }

    if (filters?.search && filters.search.trim()) {
        values.push(`%${filters.search.trim()}%`);
        const idx = values.length;
        conditions.push(
            `(t.ticket_number ILIKE $${idx} OR t.subject ILIKE $${idx} OR u.name ILIKE $${idx} OR u.login_id ILIKE $${idx} OR pg.name ILIKE $${idx})`
        );
    }

    const result = await pool.query<{
        id: number;
        ticket_number: string;
        category: string;
        priority: TicketPriority;
        subject: string;
        description: string;
        status: TicketStatus;
        created_at: Date;
        updated_at: Date;
        tenant_id: number;
        tenant_login_id: string | null;
        tenant_name: string;
        tenant_email: string;
        tenant_phone: string | null;
        pg_name: string | null;
        room_number: string | null;
        bed_label: string | null;
        messages_count: string;
    }>(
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
            u.id AS tenant_id,
            u.login_id AS tenant_login_id,
            u.name AS tenant_name,
            u.email AS tenant_email,
            u.phone AS tenant_phone,
            pg.name AS pg_name,
            rm.room_number,
            tp.bed_label,
            COUNT(m.id)::text AS messages_count
         FROM tenant_tickets t
         INNER JOIN users u ON t.tenant_id = u.id
         LEFT JOIN tenant_profiles tp ON u.id = tp.user_id
         LEFT JOIN pg_properties pg ON t.property_id = pg.id
         LEFT JOIN pg_rooms rm ON t.room_id = rm.id
         LEFT JOIN tenant_ticket_messages m ON t.id = m.ticket_id
         WHERE ${conditions.join(' AND ')}
         GROUP BY t.id, u.id, pg.name, rm.room_number, tp.bed_label
         ORDER BY
            CASE WHEN t.status = 'OPEN' THEN 0 WHEN t.status = 'IN_PROGRESS' THEN 1 ELSE 2 END,
            t.updated_at DESC`,
        values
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
        messagesCount: Number(row.messages_count || 0),
    }));
};