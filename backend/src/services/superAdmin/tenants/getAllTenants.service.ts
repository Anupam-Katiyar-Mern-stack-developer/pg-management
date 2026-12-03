// src/services/superAdmin/tenants/getAllTenants.service.ts
import pool  from '../../../config/db.js';
import type { SuperAdminTenantListItem } from '../../../types/superAdminTenants.types.js';

interface TenantListJoinedRow {
    id: number;
    login_id: string | null;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    is_blocked: boolean;
    created_at: Date;
    pg_name: string | null;
    room_number: string | null;
    bed_label: string | null;
    admin_id: number | null;
    admin_name: string | null;
    admin_email: string | null;
    total_paid: string | null;
    pending_amount: string | null;
}

export const getAllTenantsService = async (filters?: {
    search?: string;
    status?: string;
}): Promise<SuperAdminTenantListItem[]> => {
    const conditions: string[] = [`u.role = 'TENANT'`];
    const values: unknown[] = [];

    if (filters?.status === 'BLOCKED') {
        conditions.push(`u.is_blocked = TRUE`);
    } else if (filters?.status === 'ACTIVE') {
        conditions.push(`u.is_blocked = FALSE`);
    }

    if (filters?.search && filters.search.trim()) {
        values.push(`%${filters.search.trim()}%`);
        const idx = values.length;
        conditions.push(
            `(u.name ILIKE $${idx} OR u.email ILIKE $${idx} OR u.login_id ILIKE $${idx} OR u.phone ILIKE $${idx} OR pg.name ILIKE $${idx} OR admin_u.name ILIKE $${idx})`
        );
    }

    const query = `
        SELECT
            u.id,
            u.login_id,
            u.name,
            u.email,
            u.phone,
            u.is_active,
            u.is_blocked,
            u.created_at,
            pg.name AS pg_name,
            rm.room_number,
            tp.bed_label,
            admin_u.id AS admin_id,
            admin_u.name AS admin_name,
            admin_u.email AS admin_email,
            COALESCE(inv_stats.total_paid, 0) AS total_paid,
            COALESCE(inv_stats.pending_amount, 0) AS pending_amount
        FROM users u
        LEFT JOIN tenant_profiles tp ON u.id = tp.user_id
        LEFT JOIN users admin_u ON tp.admin_id = admin_u.id
        LEFT JOIN pg_properties pg ON tp.property_id = pg.id
        LEFT JOIN pg_rooms rm ON tp.room_id = rm.id
        LEFT JOIN (
            SELECT
                tenant_id,
                SUM(paid_amount) AS total_paid,
                SUM(CASE WHEN status <> 'PAID' THEN (amount - paid_amount) ELSE 0 END) AS pending_amount
            FROM rent_invoices
            GROUP BY tenant_id
        ) inv_stats ON u.id = inv_stats.tenant_id
        WHERE ${conditions.join(' AND ')}
        ORDER BY u.created_at DESC
    `;

    const result = await pool.query<TenantListJoinedRow>(query, values);

    return result.rows.map((row) => ({
        id: String(row.id),
        loginId: row.login_id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        isActive: row.is_active,
        isBlocked: row.is_blocked,
        createdAt: row.created_at.toISOString(),
        pgName: row.pg_name,
        roomNumber: row.room_number,
        bedLabel: row.bed_label,
        totalPaidAmount: Number(row.total_paid || 0),
        pendingAmount: Number(row.pending_amount || 0),
        uploadedByAdmin:
            row.admin_id && row.admin_name && row.admin_email
                ? {
                      id: String(row.admin_id),
                      name: row.admin_name,
                      email: row.admin_email,
                  }
                : null,
    }));
};