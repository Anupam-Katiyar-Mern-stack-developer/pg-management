// src/services/public/pg/createVisitRequest.service.ts
import pool from '../../../config/db.js';
import type { CreateVisitRequestInput } from '../../../types/publicPg.types.js';

export const createVisitRequestService = async (
    input: CreateVisitRequestInput
): Promise<{ id: string }> => {
    const name = input.name?.trim();
    const phone = input.phone?.trim();
    const email = input.email?.trim().toLowerCase();
    const visitDate = input.visitDate?.trim();
    const message = input.message?.trim();

    if (!name || !phone || !email || !visitDate || !message) {
        throw {
            statusCode: 400,
            message: 'Name, phone, email, visit date aur message required hain.',
        };
    }

    // Fetch property & admin_id
    const pgRes = await pool.query<{ id: number; admin_id: number }>(
        `SELECT id, admin_id
         FROM pg_properties
         WHERE id = $1 AND is_active = TRUE
         LIMIT 1`,
        [input.pgId]
    );

    if (pgRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Selected PG property not found.',
        };
    }

    const pg = pgRes.rows[0];
    const validRoomId =
        input.roomId && !Number.isNaN(Number(input.roomId))
            ? Number(input.roomId)
            : null;

    const insertRes = await pool.query<{ id: number }>(
        `INSERT INTO pg_visit_requests (
            property_id,
            admin_id,
            room_id,
            preferred_sharing,
            visitor_name,
            visitor_phone,
            visitor_email,
            visit_date,
            message,
            status
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date, $9, 'PENDING')
         RETURNING id`,
        [
            pg.id,
            pg.admin_id,
            validRoomId,
            input.preferredSharing || null,
            name,
            phone,
            email,
            visitDate,
            message,
        ]
    );

    return { id: String(insertRes.rows[0].id) };
};