// src/services/tenant/dashboard/getTenantDashboard.service.ts
import pool from '../../../config/db.js';
import type { TenantDashboardData } from '../../../types/tenantDashboard.types.js';

export const getTenantDashboardService = async (
    tenantUserId: number
): Promise<TenantDashboardData> => {
    // 1. Tenant profile + user info + PG property + Room + PG Admin contact details
    const profileQuery = `
        SELECT
            tp.id AS profile_id,
            tp.user_id,
            tp.admin_id,
            tp.property_id,
            tp.room_id,
            tp.bed_label,
            tp.aadhar_doc_url,
            tp.monthly_rent,
            tp.security_deposit,
            tp.joining_date,

            u.login_id,
            u.name,
            u.email,
            u.phone,
            u.is_active,
            u.is_blocked,

            p.name AS pg_name,
            p.pg_type,
            p.city AS pg_city,
            p.locality AS pg_locality,
            p.address AS pg_address,
            p.amenities AS pg_amenities,

            r.room_number,
            r.floor_number,
            r.room_type,

            adm.name AS admin_name,
            adm.phone AS admin_phone,
            adm.email AS admin_email
        FROM tenant_profiles tp
        INNER JOIN users u ON tp.user_id = u.id
        LEFT JOIN pg_properties p ON tp.property_id = p.id
        LEFT JOIN pg_rooms r ON tp.room_id = r.id
        LEFT JOIN users adm ON tp.admin_id = adm.id
        WHERE tp.user_id = $1 AND u.role = 'TENANT'
        LIMIT 1
    `;

    const profileRes = await pool.query(profileQuery, [tenantUserId]);

    if (profileRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant profile not found.',
        };
    }

    const row = profileRes.rows[0];
    const tenantProfileId = Number(row.profile_id);

    // 2. Parallel fetch: Pending rent_invoices summary, latest invoice, & support tickets
    const [invoiceSummaryRes, latestInvoiceRes, issueStatsRes, recentIssuesRes] =
        await Promise.all([
            pool.query<{
                pending_count: string;
                total_due: string;
            }>(
                `SELECT
                    COUNT(*) FILTER (WHERE status IN ('PENDING', 'PARTIAL', 'OVERDUE')) AS pending_count,
                    COALESCE(SUM(GREATEST(0, amount - COALESCE(paid_amount, 0)))
                        FILTER (WHERE status IN ('PENDING', 'PARTIAL', 'OVERDUE')), 0) AS total_due
                 FROM rent_invoices
                 WHERE tenant_id = $1`,
                [tenantUserId]
            ),

            pool.query<{
                id: number;
                invoice_number: string;
                billing_month: string;
                rent_amount: string;
                electricity_amount: string;
                amount: string;
                paid_amount: string;
                status: string;
                due_date: Date | null;
            }>(
                `SELECT id, invoice_number, billing_month,
                        COALESCE(rent_amount, amount) AS rent_amount,
                        COALESCE(electricity_amount, 0) AS electricity_amount,
                        amount, COALESCE(paid_amount, 0) AS paid_amount,
                        status, due_date
                 FROM rent_invoices
                 WHERE tenant_id = $1
                 ORDER BY created_at DESC
                 LIMIT 1`,
                [tenantUserId]
            ),

            pool.query<{
                open_count: string;
                in_progress_count: string;
                resolved_count: string;
            }>(
                `SELECT
                    COUNT(*) FILTER (WHERE status = 'OPEN') AS open_count,
                    COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') AS in_progress_count,
                    COUNT(*) FILTER (WHERE status = 'RESOLVED') AS resolved_count
                 FROM tenant_issues
                 WHERE tenant_id = $1`,
                [tenantProfileId]
            ),

            pool.query<{
                id: number;
                title: string;
                category: string;
                priority: string;
                status: string;
                admin_resolution_note: string | null;
                created_at: Date;
            }>(
                `SELECT id, title, category, priority, status, admin_resolution_note, created_at
                 FROM tenant_issues
                 WHERE tenant_id = $1
                 ORDER BY created_at DESC
                 LIMIT 4`,
                [tenantProfileId]
            ),
        ]);

    const invSum = invoiceSummaryRes.rows[0];
    const latestInv = latestInvoiceRes.rows[0];
    const issSum = issueStatsRes.rows[0];

    let parsedAmenities: string[] = [];
    if (Array.isArray(row.pg_amenities)) {
        parsedAmenities = row.pg_amenities;
    } else if (typeof row.pg_amenities === 'string') {
        try {
            const parsed = JSON.parse(row.pg_amenities);
            if (Array.isArray(parsed)) parsedAmenities = parsed;
        } catch {
            parsedAmenities = [];
        }
    }

    const isBlocked = Boolean(row.is_blocked);
    const isActive = Boolean(row.is_active);

    return {
        tenant: {
            profileId: String(row.profile_id),
            userId: String(row.user_id),
            loginId: row.login_id,
            name: row.name,
            email: row.email,
            phone: row.phone,
            joiningDate:
                row.joining_date instanceof Date
                    ? row.joining_date.toISOString().split('T')[0]
                    : String(row.joining_date),
            status: isBlocked ? 'BLOCKED' : isActive ? 'ACTIVE' : 'INACTIVE',
            hasKycDoc: Boolean(row.aadhar_doc_url),
        },

        stay: {
            isAssigned: Boolean(row.property_id || row.room_id),
            propertyId: row.property_id ? String(row.property_id) : null,
            pgName: row.pg_name || null,
            pgType: row.pg_type || null,
            city: row.pg_city || null,
            locality: row.pg_locality || null,
            address: row.pg_address || null,
            amenities: parsedAmenities,
            roomId: row.room_id ? String(row.room_id) : null,
            roomNumber: row.room_number || null,
            floorNumber:
                row.floor_number !== null && row.floor_number !== undefined
                    ? Number(row.floor_number)
                    : null,
            roomType: row.room_type || null,
            bedLabel: row.bed_label || null,
        },

        pgAdmin: row.admin_id
            ? {
                  id: String(row.admin_id),
                  name: row.admin_name,
                  phone: row.admin_phone,
                  email: row.admin_email,
              }
            : null,

        financials: {
            monthlyRent: Number(row.monthly_rent || 0),
            securityDeposit: Number(row.security_deposit || 0),
            totalPendingDue: Number(invSum?.total_due || 0),
            pendingInvoicesCount: Number(invSum?.pending_count || 0),
            latestInvoice: latestInv
                ? {
                      id: String(latestInv.id),
                      invoiceNumber: latestInv.invoice_number,
                      billingMonth: latestInv.billing_month,
                      rentAmount: Number(latestInv.rent_amount || 0),
                      electricityAmount: Number(latestInv.electricity_amount || 0),
                      amount: Number(latestInv.amount || 0),
                      paidAmount: Number(latestInv.paid_amount || 0),
                      status: latestInv.status,
                      dueDate:
                          latestInv.due_date instanceof Date
                              ? latestInv.due_date.toISOString().split('T')[0]
                              : latestInv.due_date
                              ? String(latestInv.due_date)
                              : null,
                  }
                : null,
        },

        supportSummary: {
            openCount: Number(issSum?.open_count || 0),
            inProgressCount: Number(issSum?.in_progress_count || 0),
            resolvedCount: Number(issSum?.resolved_count || 0),
            recentIssues: recentIssuesRes.rows.map((iss) => ({
                id: String(iss.id),
                title: iss.title,
                category: iss.category,
                priority: iss.priority,
                status: iss.status,
                adminResolutionNote: iss.admin_resolution_note || null,
                createdAt: iss.created_at.toISOString(),
            })),
        },
    };
};