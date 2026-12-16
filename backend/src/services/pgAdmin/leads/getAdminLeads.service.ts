// src/services/admin/leads/getAdminLeads.service.ts
import pool from '../../../config/db.js';
import type {
    AdminLeadItem,
    AdminLeadStatus,
    AdminLeadsSummary,
    GetAdminLeadsFilters,
    GetAdminLeadsResponse,
} from '../../../types/adminLeads.types.js';

const VALID_STATUSES: AdminLeadStatus[] = [
    'PENDING',
    'CONTACTED',
    'VISITED',
    'CONVERTED',
    'CLOSED',
];

export const getAdminLeadsService = async (
    adminUserId: number,
    filters?: GetAdminLeadsFilters
): Promise<GetAdminLeadsResponse> => {
    const page = Math.max(1, Number(filters?.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(filters?.limit) || 10));
    const offset = (page - 1) * limit;

    const rawStatus = filters?.status?.trim().toUpperCase() || 'ALL';
    const propertyId = filters?.propertyId?.trim();
    const search = filters?.search?.trim().toLowerCase() || '';

    const conditions: string[] = ['vr.admin_id = $1'];
    const values: any[] = [adminUserId];

    if (
        rawStatus !== 'ALL' &&
        VALID_STATUSES.includes(rawStatus as AdminLeadStatus)
    ) {
        values.push(rawStatus);
        conditions.push(`UPPER(vr.status) = $${values.length}`);
    }

    if (
        propertyId &&
        propertyId.toUpperCase() !== 'ALL' &&
        !Number.isNaN(Number(propertyId))
    ) {
        values.push(Number(propertyId));
        conditions.push(`vr.property_id = $${values.length}`);
    }

    if (search) {
        values.push(`%${search}%`);
        conditions.push(`(
            LOWER(vr.visitor_name) LIKE $${values.length}
            OR LOWER(vr.visitor_phone) LIKE $${values.length}
            OR LOWER(vr.visitor_email) LIKE $${values.length}
            OR LOWER(p.name) LIKE $${values.length}
            OR LOWER(COALESCE(r.room_number, '')) LIKE $${values.length}
        )`);
    }

    const whereClause = conditions.join(' AND ');

    const summaryQuery = `
        SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE UPPER(status) = 'PENDING')::int AS pending,
            COUNT(*) FILTER (WHERE UPPER(status) = 'CONTACTED')::int AS contacted,
            COUNT(*) FILTER (WHERE UPPER(status) = 'VISITED')::int AS visited,
            COUNT(*) FILTER (WHERE UPPER(status) = 'CONVERTED')::int AS converted,
            COUNT(*) FILTER (WHERE UPPER(status) = 'CLOSED')::int AS closed
        FROM pg_visit_requests
        WHERE admin_id = $1
    `;

    const countQuery = `
        SELECT COUNT(*)::int AS total_items
        FROM pg_visit_requests vr
        INNER JOIN pg_properties p ON vr.property_id = p.id
        LEFT JOIN pg_rooms r ON vr.room_id = r.id
        WHERE ${whereClause}
    `;

    const limitIdx = values.length + 1;
    const offsetIdx = values.length + 2;

    const leadsQuery = `
        SELECT
            vr.id,
            vr.property_id,
            vr.room_id,
            vr.preferred_sharing,
            vr.visitor_name,
            vr.visitor_phone,
            vr.visitor_email,
            vr.visit_date,
            vr.message,
            vr.status,
            vr.created_at,

            p.name AS pg_name,
            p.city AS pg_city,
            p.locality AS pg_locality,

            r.room_number,
            r.room_type,
            r.rent_amount AS room_rent
        FROM pg_visit_requests vr
        INNER JOIN pg_properties p ON vr.property_id = p.id
        LEFT JOIN pg_rooms r ON vr.room_id = r.id
        WHERE ${whereClause}
        ORDER BY
            CASE WHEN UPPER(vr.status) = 'PENDING' THEN 0 ELSE 1 END,
            vr.created_at DESC
        LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const propertiesQuery = `
        SELECT id, name
        FROM pg_properties
        WHERE admin_id = $1
        ORDER BY name ASC
    `;

    const [summaryRes, countRes, leadsRes, propertiesRes] = await Promise.all([
        pool.query<AdminLeadsSummary>(summaryQuery, [adminUserId]),
        pool.query<{ total_items: number }>(countQuery, values),
        pool.query(leadsQuery, [...values, limit, offset]),
        pool.query<{ id: number; name: string }>(propertiesQuery, [adminUserId]),
    ]);

    const totalItems = Number(countRes.rows[0]?.total_items || 0);
    const totalPages = totalItems > 0 ? Math.ceil(totalItems / limit) : 0;

    const leads: AdminLeadItem[] = leadsRes.rows.map((row) => ({
        id: String(row.id),
        propertyId: String(row.property_id),
        pgName: row.pg_name,
        pgCity: row.pg_city || null,
        pgLocality: row.pg_locality || null,
        roomId: row.room_id ? String(row.room_id) : null,
        roomNumber: row.room_number || null,
        roomType: row.room_type || null,
        roomRent:
            row.room_rent !== null && row.room_rent !== undefined
                ? Number(row.room_rent)
                : null,
        preferredSharing: row.preferred_sharing || null,
        visitorName: row.visitor_name,
        visitorPhone: row.visitor_phone,
        visitorEmail: row.visitor_email,
        visitDate:
            row.visit_date instanceof Date
                ? row.visit_date.toISOString().split('T')[0]
                : String(row.visit_date).split('T')[0],
        message: row.message,
        status: (row.status?.toUpperCase() || 'PENDING') as AdminLeadStatus,
        createdAt:
            row.created_at instanceof Date
                ? row.created_at.toISOString()
                : String(row.created_at),
    }));

    const rawSummary = summaryRes.rows[0];

    return {
        leads,
        summary: {
            total: Number(rawSummary?.total || 0),
            pending: Number(rawSummary?.pending || 0),
            contacted: Number(rawSummary?.contacted || 0),
            visited: Number(rawSummary?.visited || 0),
            converted: Number(rawSummary?.converted || 0),
            closed: Number(rawSummary?.closed || 0),
        },
        properties: propertiesRes.rows.map((p) => ({
            id: String(p.id),
            name: p.name,
        })),
        pagination: {
            currentPage: page,
            totalPages,
            totalItems,
            limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
        },
    };
};