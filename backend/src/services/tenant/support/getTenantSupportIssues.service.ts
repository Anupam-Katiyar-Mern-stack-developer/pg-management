// src/services/tenant/support/getTenantSupportIssues.service.ts
import pool from '../../../config/db.js';
import type {
    IssueCategory,
    IssuePriority,
    IssueStatus,
    TenantSupportIssueItem,
    TenantSupportSummary,
} from '../../../types/tenantSupport.types.js';

export const getTenantSupportIssuesService = async (
    tenantUserId: number,
    statusFilter?: string
): Promise<{
    summary: TenantSupportSummary;
    pgAdmin: { name: string; phone: string; email: string } | null;
    issues: TenantSupportIssueItem[];
}> => {
    // 1. Fetch tenant_profiles.id & assigned PG Admin details
    const profileRes = await pool.query<{
        profile_id: number;
        admin_name: string | null;
        admin_phone: string | null;
        admin_email: string | null;
    }>(
        `SELECT
            tp.id AS profile_id,
            adm.name AS admin_name,
            adm.phone AS admin_phone,
            adm.email AS admin_email
         FROM tenant_profiles tp
         INNER JOIN users u ON tp.user_id = u.id
         LEFT JOIN users adm ON tp.admin_id = adm.id
         WHERE tp.user_id = $1 AND u.role = 'TENANT'
         LIMIT 1`,
        [tenantUserId]
    );

    if (profileRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant profile not found.',
        };
    }

    const profile = profileRes.rows[0];
    const tenantProfileId = Number(profile.profile_id);

    // 2. Fetch summary counts across all tickets of this tenant
    const statsRes = await pool.query<{
        total_count: string;
        open_count: string;
        in_progress_count: string;
        resolved_count: string;
    }>(
        `SELECT
            COUNT(*) AS total_count,
            COUNT(*) FILTER (WHERE status = 'OPEN') AS open_count,
            COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') AS in_progress_count,
            COUNT(*) FILTER (WHERE status = 'RESOLVED') AS resolved_count
         FROM tenant_issues
         WHERE tenant_id = $1`,
        [tenantProfileId]
    );

    // 3. Fetch filtered issues list
    const values: any[] = [tenantProfileId];
    let statusCondition = '';

    if (
        statusFilter &&
        ['OPEN', 'IN_PROGRESS', 'RESOLVED'].includes(statusFilter.toUpperCase())
    ) {
        values.push(statusFilter.toUpperCase());
        statusCondition = `AND ti.status = $2`;
    }

    const issuesQuery = `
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
            tp.bed_label,
            p.name AS pg_name,
            r.room_number
        FROM tenant_issues ti
        INNER JOIN tenant_profiles tp ON ti.tenant_id = tp.id
        LEFT JOIN pg_properties p ON ti.property_id = p.id
        LEFT JOIN pg_rooms r ON ti.room_id = r.id
        WHERE ti.tenant_id = $1 ${statusCondition}
        ORDER BY
            CASE ti.status
                WHEN 'OPEN' THEN 1
                WHEN 'IN_PROGRESS' THEN 2
                ELSE 3
            END,
            ti.created_at DESC
    `;

    const { rows } = await pool.query(issuesQuery, values);
    const stats = statsRes.rows[0];

    return {
        summary: {
            totalIssues: Number(stats?.total_count || 0),
            openCount: Number(stats?.open_count || 0),
            inProgressCount: Number(stats?.in_progress_count || 0),
            resolvedCount: Number(stats?.resolved_count || 0),
        },
        pgAdmin: profile.admin_name
            ? {
                  name: profile.admin_name,
                  phone: profile.admin_phone || '',
                  email: profile.admin_email || '',
              }
            : null,
        issues: rows.map((row) => ({
            id: String(row.id),
            tenantProfileId: String(row.tenant_id),
            pgName: row.pg_name || null,
            roomNumber: row.room_number || null,
            bedLabel: row.bed_label || null,
            title: row.title,
            description: row.description,
            category: row.category as IssueCategory,
            priority: row.priority as IssuePriority,
            status: row.status as IssueStatus,
            adminResolutionNote: row.admin_resolution_note || null,
            resolvedAt: row.resolved_at ? row.resolved_at.toISOString() : null,
            createdAt: row.created_at.toISOString(),
        })),
    };
};