// src/services/superAdmin/properties/updatePgPenaltyStatus.service.ts
import  pool  from '../../../config/db.js';
import type {
    PenaltyStatus,
    PgPenaltyItem,
} from '../../../types/superAdminProperties.types.js';

export const updatePgPenaltyStatusService = async (
    propertyId: number,
    penaltyId: number,
    status: PenaltyStatus
): Promise<PgPenaltyItem> => {
    const result = await pool.query<{
        id: number;
        property_id: number;
        amount: string;
        reason: string;
        status: PenaltyStatus;
        due_date: Date | null;
        paid_at: Date | null;
        created_at: Date;
    }>(
        `UPDATE pg_penalties
         SET status = $1,
             paid_at = CASE WHEN $1 = 'PAID' THEN NOW() ELSE NULL END
         WHERE id = $2 AND property_id = $3
         RETURNING id, property_id, amount, reason, status, due_date, paid_at, created_at`,
        [status, penaltyId, propertyId]
    );

    const row = result.rows[0];
    if (!row) {
        throw { statusCode: 404, message: 'Penalty record not found for this PG.' };
    }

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