// src/services/tenant/tickets/createTenantTicket.service.ts
import crypto from 'crypto';
import  pool  from '../../../config/db.js';
import type { CreateTenantTicketBody, TicketPriority } from '../../../types/tenantTickets.types.js';

export const createTenantTicketService = async (
    tenantId: number,
    payload: CreateTenantTicketBody
) => {
    // 1. Tenant ka assigned PG Admin & Property fetch karo
    const profileRes = await pool.query<{
        admin_id: number;
        property_id: number | null;
        room_id: number | null;
    }>(
        `SELECT admin_id, property_id, room_id
         FROM tenant_profiles
         WHERE user_id = $1`,
        [tenantId]
    );

    const profile = profileRes.rows[0];
    if (!profile || !profile.admin_id) {
        throw {
            statusCode: 400,
            message: 'You are not assigned to any PG yet. Contact your PG Admin.',
        };
    }

    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${crypto
        .randomInt(100, 999)
        .toString()}`;

    const validPriorities: TicketPriority[] = ['LOW', 'MEDIUM', 'HIGH'];
    const priority: TicketPriority =
        payload.priority && validPriorities.includes(payload.priority)
            ? payload.priority
            : 'MEDIUM';

    const insertRes = await pool.query<{
        id: number;
        ticket_number: string;
        category: string;
        priority: TicketPriority;
        subject: string;
        description: string;
        status: string;
        created_at: Date;
    }>(
        `INSERT INTO tenant_tickets (
            ticket_number, tenant_id, admin_id, property_id, room_id,
            category, priority, subject, description, status
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'OPEN')
         RETURNING id, ticket_number, category, priority, subject, description, status, created_at`,
        [
            ticketNumber,
            tenantId,
            profile.admin_id,
            profile.property_id,
            profile.room_id,
            (payload.category || 'MAINTENANCE').toUpperCase().trim(),
            priority,
            payload.subject.trim(),
            payload.description.trim(),
        ]
    );

    const row = insertRes.rows[0];
    return {
        id: String(row.id),
        ticketNumber: row.ticket_number,
        category: row.category,
        priority: row.priority,
        subject: row.subject,
        description: row.description,
        status: row.status,
        createdAt: row.created_at.toISOString(),
    };
};