// src/services/superAdmin/getAllPgAdmins.service.ts
import pool from '../../config/db.js';
import type { ApprovalStatus } from '../../types/auth.types.js';
import type { PgAdminListItem } from '../../types/superAdmin.types.js';

interface AdminJoinedRow {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    is_blocked: boolean;
    approval_status: ApprovalStatus;
    created_at: Date;
    allowed_pg_count: number | null;
    can_use_invoicing: boolean | null;
    can_use_ticketing: boolean | null;
    can_use_online_payment: boolean | null;
}

export const getAllPgAdminsService = async (
    statusFilter?: string
): Promise<PgAdminListItem[]> => {
    const validStatuses: ApprovalStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];
    const normalizedFilter = statusFilter?.toUpperCase() as ApprovalStatus | undefined;
    const hasFilter = normalizedFilter && validStatuses.includes(normalizedFilter);

    const query = `
        SELECT
            u.id,
            u.name,
            u.email,
            u.phone,
            u.is_active,
            u.is_blocked,
            u.approval_status,
            u.created_at,
            ap.allowed_pg_count,
            ap.can_use_invoicing,
            ap.can_use_ticketing,
            ap.can_use_online_payment
        FROM users u
        LEFT JOIN admin_permissions ap ON u.id = ap.admin_id
        WHERE u.role = 'ADMIN'
        ${hasFilter ? 'AND u.approval_status = $1' : ''}
        ORDER BY
            CASE WHEN u.approval_status = 'PENDING' THEN 0 ELSE 1 END,
            u.created_at DESC
    `;

    const result = hasFilter
        ? await pool.query<AdminJoinedRow>(query, [normalizedFilter])
        : await pool.query<AdminJoinedRow>(query);

    return result.rows.map((row) => ({
        id: String(row.id),
        name: row.name,
        email: row.email,
        phone: row.phone,
        isActive: row.is_active,
        isBlocked: row.is_blocked,
        approvalStatus: row.approval_status,
        createdAt: row.created_at.toISOString(),
        permissions: {
            allowed_pg_count: row.allowed_pg_count ?? 1,
            can_use_invoicing: row.can_use_invoicing ?? true,
            can_use_ticketing: row.can_use_ticketing ?? true,
            can_use_online_payment: row.can_use_online_payment ?? false,
        },
    }));
};