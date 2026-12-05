// src/services/superAdmin/properties/getAllSuperAdminProperties.service.ts
import  pool  from '../../../config/db.js';
import type {
    PgGenderType,
    SuperAdminPropertyListItem,
} from '../../../types/superAdminProperties.types.js';

interface SuperAdminPropertyJoinedRow {
    id: number;
    name: string;
    pg_type: PgGenderType;
    city: string;
    locality: string | null;
    images: string[] | null;
    is_active: boolean;
    is_blocked: boolean;
    block_reason: string | null;
    created_at: Date;
    admin_id: number;
    admin_name: string;
    admin_email: string;
    admin_phone: string | null;
    admin_approval_status: string;
    total_rooms: string;
    total_beds: string;
    occupied_beds: string;
    total_complaints: string;
    open_complaints: string;
    total_penalties_count: string;
    unpaid_penalty_amount: string;
}

export const getAllSuperAdminPropertiesService = async (filters?: {
    search?: string;
    status?: string;
}): Promise<SuperAdminPropertyListItem[]> => {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters?.status === 'BLOCKED') {
        conditions.push(`p.is_blocked = TRUE`);
    } else if (filters?.status === 'ACTIVE') {
        conditions.push(`p.is_blocked = FALSE AND p.is_active = TRUE`);
    } else if (filters?.status === 'COMPLAINTS') {
        conditions.push(`COALESCE(c_stats.open_complaints, 0) > 0`);
    }

    if (filters?.search && filters.search.trim()) {
        values.push(`%${filters.search.trim()}%`);
        const idx = values.length;
        conditions.push(
            `(p.name ILIKE $${idx} OR p.city ILIKE $${idx} OR p.locality ILIKE $${idx} OR u.name ILIKE $${idx} OR u.email ILIKE $${idx})`
        );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
        SELECT
            p.id,
            p.name,
            p.pg_type,
            p.city,
            p.locality,
            p.images,
            p.is_active,
            p.is_blocked,
            p.block_reason,
            p.created_at,
            u.id AS admin_id,
            u.name AS admin_name,
            u.email AS admin_email,
            u.phone AS admin_phone,
            u.approval_status AS admin_approval_status,
            COALESCE(r_stats.total_rooms, 0) AS total_rooms,
            COALESCE(r_stats.total_beds, 0) AS total_beds,
            COALESCE(r_stats.occupied_beds, 0) AS occupied_beds,
            COALESCE(c_stats.total_complaints, 0) AS total_complaints,
            COALESCE(c_stats.open_complaints, 0) AS open_complaints,
            COALESCE(pen_stats.total_penalties_count, 0) AS total_penalties_count,
            COALESCE(pen_stats.unpaid_penalty_amount, 0) AS unpaid_penalty_amount
        FROM pg_properties p
        INNER JOIN users u ON p.admin_id = u.id
        LEFT JOIN (
            SELECT
                property_id,
                COUNT(*)::int AS total_rooms,
                COALESCE(SUM(total_beds), 0)::int AS total_beds,
                COALESCE(SUM(occupied_beds), 0)::int AS occupied_beds
            FROM pg_rooms
            GROUP BY property_id
        ) r_stats ON p.id = r_stats.property_id
        LEFT JOIN (
            SELECT
                property_id,
                COUNT(*)::int AS total_complaints,
                COUNT(*) FILTER (WHERE status <> 'RESOLVED')::int AS open_complaints
            FROM pg_complaints
            GROUP BY property_id
        ) c_stats ON p.id = c_stats.property_id
        LEFT JOIN (
            SELECT
                property_id,
                COUNT(*)::int AS total_penalties_count,
                COALESCE(SUM(amount) FILTER (WHERE status = 'UNPAID'), 0) AS unpaid_penalty_amount
            FROM pg_penalties
            GROUP BY property_id
        ) pen_stats ON p.id = pen_stats.property_id
        ${whereClause}
        ORDER BY
            COALESCE(c_stats.open_complaints, 0) DESC,
            COALESCE(c_stats.total_complaints, 0) DESC,
            p.created_at DESC
    `;

    const result = await pool.query<SuperAdminPropertyJoinedRow>(query, values);

    return result.rows.map((row) => ({
        id: String(row.id),
        name: row.name,
        pgType: row.pg_type || 'CO_ED',
        city: row.city,
        locality: row.locality,
        coverImage: row.images && row.images.length > 0 ? row.images[0] : null,
        isActive: row.is_active,
        isBlocked: row.is_blocked,
        blockReason: row.block_reason,
        totalRooms: Number(row.total_rooms || 0),
        totalBeds: Number(row.total_beds || 0),
        occupiedBeds: Number(row.occupied_beds || 0),
        totalComplaints: Number(row.total_complaints || 0),
        openComplaints: Number(row.open_complaints || 0),
        totalPenaltiesCount: Number(row.total_penalties_count || 0),
        unpaidPenaltyAmount: Number(row.unpaid_penalty_amount || 0),
        createdAt: row.created_at.toISOString(),
        ownerAdmin: {
            id: String(row.admin_id),
            name: row.admin_name,
            email: row.admin_email,
            phone: row.admin_phone,
            approvalStatus: row.admin_approval_status,
        },
    }));
};