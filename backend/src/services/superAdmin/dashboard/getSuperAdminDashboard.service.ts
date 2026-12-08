// src/services/superAdmin/dashboard/getSuperAdminDashboard.service.ts
import pool from '../../../config/db.js';
import type { SuperAdminDashboardData } from '../../../types/superAdmin.types.js';

export const getSuperAdminDashboardService =
    async (): Promise<SuperAdminDashboardData> => {
        const [
            adminStatsRes,
            propertyStatsRes,
            tenantStatsRes,
            financialStatsRes,
            pendingAdminsRes,
            recentAdminsRes,
            recentPropertiesRes,
            recentTenantsRes,
            paymentTableRes,
        ] = await Promise.all([
            // 1. PG Admins Stats
            pool.query<{
                total: string;
                approved: string;
                pending: string;
                rejected: string;
                blocked: string;
            }>(`
                SELECT
                    COUNT(*) AS total,
                    COUNT(*) FILTER (WHERE approval_status = 'APPROVED') AS approved,
                    COUNT(*) FILTER (WHERE approval_status = 'PENDING') AS pending,
                    COUNT(*) FILTER (WHERE approval_status = 'REJECTED') AS rejected,
                    COUNT(*) FILTER (WHERE is_blocked = TRUE) AS blocked
                FROM users
                WHERE role = 'ADMIN'
            `),

            // 2. PG Properties & Rooms Occupancy Stats
            pool.query<{
                total_properties: string;
                active_properties: string;
                total_rooms: string;
                total_beds: string;
                occupied_beds: string;
            }>(`
                SELECT
                    (SELECT COUNT(*) FROM pg_properties) AS total_properties,
                    (SELECT COUNT(*) FROM pg_properties WHERE is_active = TRUE) AS active_properties,
                    COUNT(r.id) AS total_rooms,
                    COALESCE(SUM(r.total_beds), 0) AS total_beds,
                    COALESCE(SUM(r.occupied_beds), 0) AS occupied_beds
                FROM pg_rooms r
            `),

            // 3. Tenants Stats
            pool.query<{
                total: string;
                active: string;
                blocked: string;
            }>(`
                SELECT
                    COUNT(tp.id) AS total,
                    COUNT(tp.id) FILTER (WHERE u.is_active = TRUE AND u.is_blocked = FALSE) AS active,
                    COUNT(tp.id) FILTER (WHERE u.is_blocked = TRUE) AS blocked
                FROM tenant_profiles tp
                INNER JOIN users u ON tp.user_id = u.id
                WHERE u.role = 'TENANT'
            `),

            // 4. Expected Monthly Rent & Security Deposit across active tenants
            pool.query<{
                expected_monthly_rent: string;
                total_security_deposit: string;
            }>(`
                SELECT
                    COALESCE(SUM(tp.monthly_rent) FILTER (WHERE u.is_active = TRUE AND u.is_blocked = FALSE), 0) AS expected_monthly_rent,
                    COALESCE(SUM(tp.security_deposit), 0) AS total_security_deposit
                FROM tenant_profiles tp
                INNER JOIN users u ON tp.user_id = u.id
                WHERE u.role = 'TENANT'
            `),

            // 5. Pending PG Admin Approvals (Action required list)
            pool.query<{
                id: number;
                login_id: string;
                name: string;
                email: string;
                phone: string;
                approval_status: string;
                created_at: Date;
            }>(`
                SELECT id, login_id, name, email, phone, approval_status, created_at
                FROM users
                WHERE role = 'ADMIN' AND approval_status = 'PENDING'
                ORDER BY created_at DESC
                LIMIT 10
            `),

            // 6. Recent PG Admins with Property & Tenant Counts
            pool.query<{
                id: number;
                login_id: string;
                name: string;
                email: string;
                phone: string;
                approval_status: string;
                is_active: boolean;
                is_blocked: boolean;
                property_count: string;
                tenant_count: string;
                created_at: Date;
            }>(`
                SELECT
                    u.id,
                    u.login_id,
                    u.name,
                    u.email,
                    u.phone,
                    u.approval_status,
                    u.is_active,
                    u.is_blocked,
                    (SELECT COUNT(*) FROM pg_properties p WHERE p.admin_id = u.id) AS property_count,
                    (SELECT COUNT(*) FROM tenant_profiles tp WHERE tp.admin_id = u.id) AS tenant_count,
                    u.created_at
                FROM users u
                WHERE u.role = 'ADMIN'
                ORDER BY u.created_at DESC
                LIMIT 8
            `),

            // 7. Recent PG Properties Overview
            pool.query<{
                id: number;
                name: string;
                pg_type: string | null;
                city: string | null;
                locality: string | null;
                is_active: boolean;
                admin_name: string;
                admin_email: string;
                total_rooms: string;
                total_beds: string;
                occupied_beds: string;
                created_at: Date;
            }>(`
                SELECT
                    p.id,
                    p.name,
                    p.pg_type,
                    p.city,
                    p.locality,
                    p.is_active,
                    u.name AS admin_name,
                    u.email AS admin_email,
                    COUNT(r.id) AS total_rooms,
                    COALESCE(SUM(r.total_beds), 0) AS total_beds,
                    COALESCE(SUM(r.occupied_beds), 0) AS occupied_beds,
                    p.created_at
                FROM pg_properties p
                INNER JOIN users u ON p.admin_id = u.id
                LEFT JOIN pg_rooms r ON r.property_id = p.id
                GROUP BY p.id, u.id
                ORDER BY p.created_at DESC
                LIMIT 6
            `),

            // 8. Recent Tenants Across Platform
            pool.query<{
                id: number;
                login_id: string;
                name: string;
                phone: string;
                pg_name: string | null;
                room_number: string | null;
                monthly_rent: string;
                is_active: boolean;
                is_blocked: boolean;
                joining_date: Date;
            }>(`
                SELECT
                    tp.id,
                    u.login_id,
                    u.name,
                    u.phone,
                    p.name AS pg_name,
                    r.room_number,
                    tp.monthly_rent,
                    u.is_active,
                    u.is_blocked,
                    tp.joining_date
                FROM tenant_profiles tp
                INNER JOIN users u ON tp.user_id = u.id
                LEFT JOIN pg_properties p ON tp.property_id = p.id
                LEFT JOIN pg_rooms r ON tp.room_id = r.id
                WHERE u.role = 'TENANT'
                ORDER BY tp.created_at DESC
                LIMIT 8
            `),

            // 9. Optional payments table check
            pool.query<{ table_name: string | null }>(`
                SELECT COALESCE(
                    to_regclass('public.payments')::text,
                    to_regclass('public.rent_payments')::text
                ) AS table_name
            `),
        ]);

        // Calculate total collected revenue if payments table exists
        let totalCollectedRevenue = 0;
        const paymentTable = paymentTableRes.rows[0]?.table_name;
        if (paymentTable) {
            const revRes = await pool.query<{ total_collected: string }>(`
                SELECT COALESCE(SUM(amount), 0) AS total_collected
                FROM ${paymentTable}
                WHERE UPPER(COALESCE(status, 'PAID')) IN ('PAID', 'COMPLETED', 'SUCCESS')
            `);
            totalCollectedRevenue = Number(revRes.rows[0]?.total_collected || 0);
        }

        const adminRow = adminStatsRes.rows[0];
        const propRow = propertyStatsRes.rows[0];
        const tenantRow = tenantStatsRes.rows[0];
        const finRow = financialStatsRes.rows[0];

        const totalBeds = Number(propRow?.total_beds || 0);
        const occupiedBeds = Number(propRow?.occupied_beds || 0);
        const availableBeds = Math.max(0, totalBeds - occupiedBeds);
        const occupancyRate =
            totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

        return {
            stats: {
                admins: {
                    total: Number(adminRow?.total || 0),
                    approved: Number(adminRow?.approved || 0),
                    pending: Number(adminRow?.pending || 0),
                    rejected: Number(adminRow?.rejected || 0),
                    blocked: Number(adminRow?.blocked || 0),
                },
                properties: {
                    totalProperties: Number(propRow?.total_properties || 0),
                    activeProperties: Number(propRow?.active_properties || 0),
                    totalRooms: Number(propRow?.total_rooms || 0),
                    totalBeds,
                    occupiedBeds,
                    availableBeds,
                    occupancyRate,
                },
                tenants: {
                    total: Number(tenantRow?.total || 0),
                    active: Number(tenantRow?.active || 0),
                    blocked: Number(tenantRow?.blocked || 0),
                },
                financials: {
                    expectedMonthlyRent: Number(finRow?.expected_monthly_rent || 0),
                    totalSecurityDeposit: Number(finRow?.total_security_deposit || 0),
                    totalCollectedRevenue,
                },
            },

            pendingAdmins: pendingAdminsRes.rows.map((row) => ({
                id: String(row.id),
                loginId: row.login_id,
                name: row.name,
                email: row.email,
                phone: row.phone,
                approvalStatus: row.approval_status,
                createdAt: row.created_at.toISOString(),
            })),

            recentAdmins: recentAdminsRes.rows.map((row) => ({
                id: String(row.id),
                loginId: row.login_id,
                name: row.name,
                email: row.email,
                phone: row.phone,
                approvalStatus: row.approval_status,
                isActive: Boolean(row.is_active),
                isBlocked: Boolean(row.is_blocked),
                propertyCount: Number(row.property_count || 0),
                tenantCount: Number(row.tenant_count || 0),
                createdAt: row.created_at.toISOString(),
            })),

            recentProperties: recentPropertiesRes.rows.map((row) => ({
                id: String(row.id),
                name: row.name,
                pgType: row.pg_type || null,
                city: row.city || null,
                locality: row.locality || null,
                isActive: Boolean(row.is_active),
                adminName: row.admin_name,
                adminEmail: row.admin_email,
                totalRooms: Number(row.total_rooms || 0),
                totalBeds: Number(row.total_beds || 0),
                occupiedBeds: Number(row.occupied_beds || 0),
                createdAt: row.created_at.toISOString(),
            })),

            recentTenants: recentTenantsRes.rows.map((row) => ({
                id: String(row.id),
                loginId: row.login_id,
                name: row.name,
                phone: row.phone,
                pgName: row.pg_name || null,
                roomNumber: row.room_number || null,
                monthlyRent: Number(row.monthly_rent || 0),
                status: row.is_blocked
                    ? 'BLOCKED'
                    : row.is_active
                        ? 'ACTIVE'
                        : 'INACTIVE',
                joiningDate:
                    row.joining_date instanceof Date
                        ? row.joining_date.toISOString().split('T')[0]
                        : String(row.joining_date),
            })),
        };
    };