// src/services/pgAdmin/support/createAdminSupportTicket.service.ts
import crypto from 'crypto';
import  pool  from '../../../config/db.js';
import type { CreateAdminSupportBody, SupportPriority } from '../../../types/adminSupport.types.js';

export const createAdminSupportTicketService = async (
    adminId: number,
    payload: CreateAdminSupportBody
) => {
    const ticketNumber = `SUP-${Date.now().toString().slice(-6)}-${crypto
        .randomInt(100, 999)
        .toString()}`;

    const validPriorities: SupportPriority[] = ['LOW', 'MEDIUM', 'HIGH'];
    const priority: SupportPriority =
        payload.priority && validPriorities.includes(payload.priority)
            ? payload.priority
            : 'MEDIUM';

    const result = await pool.query<{
        id: number;
        ticket_number: string;
        category: string;
        priority: SupportPriority;
        subject: string;
        description: string;
        status: string;
        created_at: Date;
    }>(
        `INSERT INTO admin_support_tickets (
            ticket_number, admin_id, category, priority, subject, description, status
         )
         VALUES ($1, $2, $3, $4, $5, $6, 'OPEN')
         RETURNING id, ticket_number, category, priority, subject, description, status, created_at`,
        [
            ticketNumber,
            adminId,
            (payload.category || 'GENERAL').toUpperCase().trim(),
            priority,
            payload.subject.trim(),
            payload.description.trim(),
        ]
    );

    const row = result.rows[0];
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