// src/services/pgAdmin/dashboard/getPgAdminDashboard.service.ts
import pool from '../../../config/db.js';
import type { PgAdminDashboardData } from '../../../types/pgAdminDashboard.types.js';

export const getPgAdminDashboardService = async (
    adminId: number
): Promise<PgAdminDashboardData> => {
    const [
        propertyStatsRes,
        tenantStatsRes,
        financialStatsRes,
        propertyBreakdownRes,
        vacantRoomsRes,
        recentTenantsRes,
        paymentTableRes,
    ] = await Promise.all([
        // 1. Admin ke PG Properties & Rooms Stats
        pool.query<{
            total_properties: string;
            active_properties: string;
            total_rooms: string;
            total_beds: string;
            occupied_beds: string;
        }>(
            `
            SELECT
                (SELECT COUNT(*) FROM pg_properties WHERE admin_id = $1) AS total_properties,
                (SELECT COUNT(*) FROM pg_properties WHERE admin_id = $1 AND is_active = TRUE) AS active_properties,
                COUNT(r.id) AS total_rooms,
                COALESCE(SUM(r.total_beds), 0) AS total_beds,
                COALESCE(SUM(r.occupied_beds), 0) AS occupied_beds
            FROM pg_properties p
            LEFT JOIN pg_rooms r ON r.property_id = p.id
            WHERE p.admin_id = $1
            `,
            [adminId]
        ),

        // 2. Admin ke Tenants & KYC Pending Stats
        pool.query<{
            total: string;
            active: string;
            blocked: string;
            kyc_pending: string;
        }>(
            `
            SELECT
                COUNT(tp.id) AS total,
                COUNT(tp.id) FILTER (WHERE u.is_active = TRUE AND u.is_blocked = FALSE) AS active,
                COUNT(tp.id) FILTER (WHERE u.is_blocked = TRUE) AS blocked,
                COUNT(tp.id) FILTER (WHERE tp.aadhar_doc_url IS NULL OR tp.aadhar_doc_url = '') AS kyc_pending
            FROM tenant_profiles tp
            INNER JOIN users u ON tp.user_id = u.id
            WHERE tp.admin_id = $1 AND u.role = 'TENANT'
            `,
            [adminId]
        ),

        // 3. Expected Monthly Rent & Security Deposit Pool
        pool.query<{
            expected_monthly_rent: string;
            total_security_deposit: string;
        }>(
            `
            SELECT
                COALESCE(SUM(tp.monthly_rent) FILTER (WHERE u.is_active = TRUE AND u.is_blocked = FALSE), 0) AS expected_monthly_rent,
                COALESCE(SUM(tp.security_deposit), 0) AS total_security_deposit
            FROM tenant_profiles tp
            INNER JOIN users u ON tp.user_id = u.id
            WHERE tp.admin_id = $1 AND u.role = 'TENANT'
            `,
            [adminId]
        ),

        // 4. Property-wise Occupancy & Rent Breakdown
        pool.query<{
            id: number;
            name: string;
            pg_type: string | null;
            city: string | null;
            locality: string | null;
            is_active: boolean;
            total_rooms: string;
            total_beds: string;
            occupied_beds: string;
            expected_monthly_rent: string;
        }>(
            `
            SELECT
                p.id,
                p.name,
                p.pg_type,
                p.city,
                p.locality,
                p.is_active,
                COUNT(DISTINCT r.id) AS total_rooms,
                COALESCE(SUM(r.total_beds), 0) AS total_beds,
                COALESCE(SUM(r.occupied_beds), 0) AS occupied_beds,
                COALESCE((
                    SELECT SUM(tp.monthly_rent)
                    FROM tenant_profiles tp
                    INNER JOIN users u ON tp.user_id = u.id
                    WHERE tp.property_id = p.id
                      AND u.is_active = TRUE
                      AND u.is_blocked = FALSE
                ), 0) AS expected_monthly_rent
            FROM pg_properties p
            LEFT JOIN pg_rooms r ON r.property_id = p.id
            WHERE p.admin_id = $1
            GROUP BY p.id
            ORDER BY p.created_at DESC
            `,
            [adminId]
        ),

        // 5. Vacant Rooms Highlight (Quick Bed Allocation ke liye)
        pool.query<{
            id: number;
            property_id: number;
            pg_name: string;
            room_number: string;
            floor_number: number;
            room_type: string;
            rent_amount: string;
            total_beds: number;
            occupied_beds: number;
        }>(
            `
            SELECT
                r.id,
                r.property_id,
                p.name AS pg_name,
                r.room_number,
                r.floor_number,
                r.room_type,
                r.rent_amount,
                r.total_beds,
                r.occupied_beds
            FROM pg_rooms r
            INNER JOIN pg_properties p ON r.property_id = p.id
            WHERE p.admin_id = $1
              AND p.is_active = TRUE
              AND r.is_available = TRUE
              AND r.occupied_beds < r.total_beds
            ORDER BY (r.total_beds - r.occupied_beds) DESC, r.room_number ASC
            LIMIT 8
            `,
            [adminId]
        ),

        // 6. Recent Tenants Onboarded by this Admin
        pool.query<{
            id: number;
            login_id: string;
            name: string;
            phone: string;
            pg_name: string | null;
            room_number: string | null;
            bed_label: string | null;
            monthly_rent: string;
            aadhar_doc_url: string | null;
            is_active: boolean;
            is_blocked: boolean;
            joining_date: Date;
        }>(
            `
            SELECT
                tp.id,
                u.login_id,
                u.name,
                u.phone,
                p.name AS pg_name,
                r.room_number,
                tp.bed_label,
                tp.monthly_rent,
                tp.aadhar_doc_url,
                u.is_active,
                u.is_blocked,
                tp.joining_date
            FROM tenant_profiles tp
            INNER JOIN users u ON tp.user_id = u.id
            LEFT JOIN pg_properties p ON tp.property_id = p.id
            LEFT JOIN pg_rooms r ON tp.room_id = r.id
            WHERE tp.admin_id = $1 AND u.role = 'TENANT'
            ORDER BY tp.created_at DESC
            LIMIT 8
            `,
            [adminId]
        ),

        // 7. Optional Payments Table Check
        pool.query<{ table_name: string | null }>(`
            SELECT COALESCE(
                to_regclass('public.payments')::text,
                to_regclass('public.rent_payments')::text
            ) AS table_name
        `),
    ]);

    // Calculate collected revenue if payments table exists
    let totalCollectedRevenue = 0;
    let currentMonthCollected = 0;
    const paymentTable = paymentTableRes.rows[0]?.table_name;

    if (paymentTable) {
        const revRes = await pool.query<{
            total_collected: string;
            month_collected: string;
        }>(
            `
            SELECT
                COALESCE(SUM(pay.amount), 0) AS total_collected,
                COALESCE(SUM(pay.amount) FILTER (
                    WHERE DATE_TRUNC('month', COALESCE(pay.payment_date, pay.created_at)) = DATE_TRUNC('month', CURRENT_DATE)
                ), 0) AS month_collected
            FROM ${paymentTable} pay
            INNER JOIN tenant_profiles tp ON pay.tenant_id = tp.id
            WHERE tp.admin_id = $1
              AND UPPER(COALESCE(pay.status, 'PAID')) IN ('PAID', 'COMPLETED', 'SUCCESS')
            `,
            [adminId]
        );

        totalCollectedRevenue = Number(revRes.rows[0]?.total_collected || 0);
        currentMonthCollected = Number(revRes.rows[0]?.month_collected || 0);
    }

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
                kycPending: Number(tenantRow?.kyc_pending || 0),
            },
            financials: {
                expectedMonthlyRent: Number(finRow?.expected_monthly_rent || 0),
                totalSecurityDeposit: Number(finRow?.total_security_deposit || 0),
                totalCollectedRevenue,
                currentMonthCollected,
            },
        },

        propertyBreakdown: propertyBreakdownRes.rows.map((row) => {
            const pTotalBeds = Number(row.total_beds || 0);
            const pOccupiedBeds = Number(row.occupied_beds || 0);
            const pAvailableBeds = Math.max(0, pTotalBeds - pOccupiedBeds);
            const pOccupancyRate =
                pTotalBeds > 0 ? Math.round((pOccupiedBeds / pTotalBeds) * 100) : 0;

            return {
                id: String(row.id),
                name: row.name,
                pgType: row.pg_type || null,
                city: row.city || null,
                locality: row.locality || null,
                isActive: Boolean(row.is_active),
                totalRooms: Number(row.total_rooms || 0),
                totalBeds: pTotalBeds,
                occupiedBeds: pOccupiedBeds,
                availableBeds: pAvailableBeds,
                occupancyRate: pOccupancyRate,
                expectedMonthlyRent: Number(row.expected_monthly_rent || 0),
            };
        }),

        vacantRooms: vacantRoomsRes.rows.map((row) => ({
            id: String(row.id),
            propertyId: String(row.property_id),
            pgName: row.pg_name,
            roomNumber: row.room_number,
            floorNumber: Number(row.floor_number || 0),
            roomType: row.room_type,
            rentAmount: Number(row.rent_amount || 0),
            totalBeds: Number(row.total_beds || 0),
            occupiedBeds: Number(row.occupied_beds || 0),
            availableBeds: Math.max(
                0,
                Number(row.total_beds || 0) - Number(row.occupied_beds || 0)
            ),
        })),

        recentTenants: recentTenantsRes.rows.map((row) => ({
            id: String(row.id),
            loginId: row.login_id,
            name: row.name,
            phone: row.phone,
            pgName: row.pg_name || null,
            roomNumber: row.room_number || null,
            bedLabel: row.bed_label || null,
            monthlyRent: Number(row.monthly_rent || 0),
            hasKycDoc: Boolean(row.aadhar_doc_url),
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