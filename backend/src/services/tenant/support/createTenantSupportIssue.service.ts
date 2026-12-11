// src/services/tenant/support/createTenantSupportIssue.service.ts
import pool from '../../../config/db.js';
import type {
    CreateTenantSupportIssueInput,
    IssueCategory,
    IssuePriority,
    IssueStatus,
    TenantSupportIssueItem,
} from '../../../types/tenantSupport.types.js';

const ALLOWED_CATEGORIES: IssueCategory[] = [
    'MAINTENANCE',
    'PLUMBING',
    'ELECTRICAL',
    'WIFI',
    'CLEANING',
    'BILLING',
    'FOOD',
    'OTHER',
];

const ALLOWED_PRIORITIES: IssuePriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export const createTenantSupportIssueService = async (
    tenantUserId: number,
    input: CreateTenantSupportIssueInput
): Promise<TenantSupportIssueItem> => {
    const title = input.title?.trim();
    const description = input.description?.trim();

    if (!title || title.length < 3) {
        throw {
            statusCode: 400,
            message: 'Issue title must be at least 3 characters long.',
        };
    }

    if (!description || description.length < 5) {
        throw {
            statusCode: 400,
            message: 'Please provide a clear description of the issue.',
        };
    }

    const normalizedCategory = (
        input.category || 'MAINTENANCE'
    ).toUpperCase() as IssueCategory;
    const category: IssueCategory = ALLOWED_CATEGORIES.includes(normalizedCategory)
        ? normalizedCategory
        : 'OTHER';

    const normalizedPriority = (
        input.priority || 'MEDIUM'
    ).toUpperCase() as IssuePriority;
    const priority: IssuePriority = ALLOWED_PRIORITIES.includes(normalizedPriority)
        ? normalizedPriority
        : 'MEDIUM';

    // Fetch tenant_profiles record to attach profileId, admin_id, property_id & room_id
    const tenantRes = await pool.query<{
        profile_id: number;
        admin_id: number;
        property_id: number | null;
        room_id: number | null;
        bed_label: string | null;
        pg_name: string | null;
        room_number: string | null;
    }>(
        `SELECT
            tp.id AS profile_id,
            tp.admin_id,
            tp.property_id,
            tp.room_id,
            tp.bed_label,
            p.name AS pg_name,
            r.room_number
         FROM tenant_profiles tp
         INNER JOIN users u ON tp.user_id = u.id
         LEFT JOIN pg_properties p ON tp.property_id = p.id
         LEFT JOIN pg_rooms r ON tp.room_id = r.id
         WHERE tp.user_id = $1 AND u.role = 'TENANT'
         LIMIT 1`,
        [tenantUserId]
    );

    if (tenantRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant profile not found.',
        };
    }

    const tenant = tenantRes.rows[0];

    const insertRes = await pool.query<{
        id: number;
        tenant_id: number;
        title: string;
        description: string;
        category: IssueCategory;
        priority: IssuePriority;
        status: IssueStatus;
        admin_resolution_note: string | null;
        resolved_at: Date | null;
        created_at: Date;
    }>(
        `INSERT INTO tenant_issues (
            tenant_id,
            admin_id,
            property_id,
            room_id,
            title,
            description,
            category,
            priority,
            status
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'OPEN')
         RETURNING *`,
        [
            tenant.profile_id,
            tenant.admin_id,
            tenant.property_id,
            tenant.room_id,
            title,
            description,
            category,
            priority,
        ]
    );

    const created = insertRes.rows[0];

    return {
        id: String(created.id),
        tenantProfileId: String(created.tenant_id),
        pgName: tenant.pg_name || null,
        roomNumber: tenant.room_number || null,
        bedLabel: tenant.bed_label || null,
        title: created.title,
        description: created.description,
        category: created.category,
        priority: created.priority,
        status: created.status,
        adminResolutionNote: created.admin_resolution_note,
        resolvedAt: null,
        createdAt: created.created_at.toISOString(),
    };
};