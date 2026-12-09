// src/services/pgAdmin/profile/manageTenantIssues.service.ts
import pool from '../../../config/db.js';
import type { TenantIssueItem } from '../../../types/pgAdminProfile.types.js';

export const getAdminTenantIssuesService = async (
    adminId: number,
    statusFilter?: string
): Promise<TenantIssueItem[]> => {
    const values: any[] = [adminId];
    let statusCondition = '';

    if (
        statusFilter &&
        ['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(statusFilter.toUpperCase())
    ) {
        values.push(statusFilter.toUpperCase());
        statusCondition = `AND ti.status = $2`;
    }

    const query = `
        SELECT
            ti.id,
            ti.tenant_id,
            ti.title,
            ti.description,
            ti.category,
            ti.priority,
            ti.status,
            ti.admin_resolution_note,
            ti.resolved_at,
            ti.created_at,
            u.name AS tenant_name,
            u.login_id AS tenant_login_id,
            u.phone AS tenant_phone,
            tp.bed_label,
            p.name AS pg_name,
            r.room_number
        FROM tenant_issues ti
        INNER JOIN tenant_profiles tp ON ti.tenant_id = tp.id
        INNER JOIN users u ON tp.user_id = u.id
        LEFT JOIN pg_properties p ON ti.property_id = p.id
        LEFT JOIN pg_rooms r ON ti.room_id = r.id
        WHERE ti.admin_id = $1 ${statusCondition}
        ORDER BY
            CASE ti.status
                WHEN 'OPEN' THEN 1
                WHEN 'IN_PROGRESS' THEN 2
                ELSE 3
            END,
            ti.created_at DESC
    `;

    const { rows } = await pool.query(query, values);

    return rows.map((row) => ({
        id: String(row.id),
        tenantId: String(row.tenant_id),
        tenantName: row.tenant_name,
        tenantLoginId: row.tenant_login_id,
        tenantPhone: row.tenant_phone,
        pgName: row.pg_name || null,
        roomNumber: row.room_number || null,
        bedLabel: row.bed_label || null,
        title: row.title,
        description: row.description,
        category: row.category,
        priority: row.priority,
        status: row.status,
        adminResolutionNote: row.admin_resolution_note || null,
        resolvedAt: row.resolved_at ? row.resolved_at.toISOString() : null,
        createdAt: row.created_at.toISOString(),
    }));
};

export const resolveTenantIssueService = async (
    adminId: number,
    issueId: number,
    status: 'IN_PROGRESS' | 'RESOLVED',
    resolutionNote?: string
) => {
    if (!['IN_PROGRESS', 'RESOLVED'].includes(status)) {
        throw {
            statusCode: 400,
            message: 'Status must be IN_PROGRESS or RESOLVED.',
        };
    }

    const updateRes = await pool.query<{
        id: number;
        status: 'IN_PROGRESS' | 'RESOLVED';
        admin_resolution_note: string | null;
        resolved_at: Date | null;
    }>(
        `UPDATE tenant_issues
         SET status = $1,
             admin_resolution_note = COALESCE($2, admin_resolution_note),
             resolved_at = CASE WHEN $1 = 'RESOLVED' THEN CURRENT_TIMESTAMP ELSE NULL END
         WHERE id = $3 AND admin_id = $4
         RETURNING id, status, admin_resolution_note, resolved_at`,
        [status, resolutionNote?.trim() || null, issueId, adminId]
    );

    if (updateRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant issue not found or unauthorized.',
        };
    }

    const row = updateRes.rows[0];
    return {
        id: String(row.id),
        status: row.status,
        adminResolutionNote: row.admin_resolution_note,
        resolvedAt: row.resolved_at ? row.resolved_at.toISOString() : null,
    };
};