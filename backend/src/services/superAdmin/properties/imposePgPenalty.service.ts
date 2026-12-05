// src/services/superAdmin/properties/imposePgPenalty.service.ts
import  pool  from '../../../config/db.js';
import type {
    ImposePgPenaltyBody,
    PenaltyStatus,
    PgPenaltyItem,
} from '../../../types/superAdminProperties.types.js';

export const imposePgPenaltyService = async (
    superAdminId: number,
    propertyId: number,
    payload: ImposePgPenaltyBody
): Promise<PgPenaltyItem> => {
    // 1. Fetch PG & its owner admin_id
    const pgRes = await pool.query<{ id: number; admin_id: number }>(
        `SELECT id, admin_id FROM pg_properties WHERE id = $1`,
        [propertyId]
    );

    const pg = pgRes.rows[0];
    if (!pg) {
        throw { statusCode: 404, message: 'PG property not found.' };
    }

    // 2. Insert penalty record
    const insertRes = await pool.query<{
        id: number;
        property_id: number;
        amount: string;
        reason: string;
        status: PenaltyStatus;
        due_date: Date | null;
        paid_at: Date | null;
        created_at: Date;
    }>(
        `INSERT INTO pg_penalties (
            property_id, admin_id, imposed_by_super_admin_id, amount, reason, status, due_date
         )
         VALUES ($1, $2, $3, $4, $5, 'UNPAID', $6)
         RETURNING id, property_id, amount, reason, status, due_date, paid_at, created_at`,
        [
            propertyId,
            pg.admin_id,
            superAdminId,
            payload.amount,
            payload.reason.trim(),
            payload.dueDate || null,
        ]
    );

    const row = insertRes.rows[0];
    return {
        id: String(row.id),
        propertyId: String(row.property_id),
        amount: Number(row.amount),
        reason: row.reason,
        status: row.status,
        dueDate: row.due_date ? row.due_date.toISOString() : null,
        paidAt: row.paid_at ? row.paid_at.toISOString() : null,
        createdAt: row.created_at.toISOString(),
    };
};