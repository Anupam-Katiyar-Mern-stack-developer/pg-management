// src/services/pgAdmin/tenant/getTenantDetails.service.ts
import pool from '../../../config/db.js';
import type {
    TenantFullDetails,
    TenantPaymentRecord,
} from '../../../types/pgAdminTenant.types.js';

export const getTenantDetailsService = async (
    adminId: number,
    tenantId: number
): Promise<TenantFullDetails> => {
    // 1. Tenant profile + user account + PG property + Room details fetch karein
    const query = `
        SELECT
            tp.id,
            tp.user_id,
            tp.property_id,
            tp.room_id,
            tp.bed_label,
            tp.aadhar_number,
            tp.aadhar_doc_url,
            tp.permanent_address,
            tp.emergency_contact,
            tp.monthly_rent,
            tp.security_deposit,
            tp.joining_date,
            tp.created_at,

            u.login_id,
            u.name,
            u.email,
            u.phone,
            u.is_active,
            u.is_blocked,
            u.approval_status,

            p.name AS pg_name,
            p.pg_type,
            p.city AS pg_city,
            p.locality AS pg_locality,
            p.address AS pg_address,

            r.room_number,
            r.floor_number,
            r.room_type,
            r.rent_amount AS room_rent_amount,
            r.security_deposit AS room_security_deposit,
            r.total_beds,
            r.occupied_beds
        FROM tenant_profiles tp
        INNER JOIN users u ON tp.user_id = u.id
        LEFT JOIN pg_properties p ON tp.property_id = p.id
        LEFT JOIN pg_rooms r ON tp.room_id = r.id
        WHERE tp.id = $1 AND tp.admin_id = $2 AND u.role = 'TENANT'
        LIMIT 1
    `;

    const { rows } = await pool.query(query, [tenantId, adminId]);

    if (rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant not found or you do not have permission to view this tenant.',
        };
    }

    const row = rows[0];

    // 2. Payments table agar DB me exist karti hai toh tenant ke payments fetch karein
    let payments: TenantPaymentRecord[] = [];
    let totalRentPaid = 0;
    let totalSecurityPaid = 0;

    const paymentTableCheck = await pool.query<{ table_name: string | null }>(
        `SELECT COALESCE(
            to_regclass('public.payments')::text,
            to_regclass('public.rent_payments')::text
         ) AS table_name`
    );

    const paymentTable = paymentTableCheck.rows[0]?.table_name;

    if (paymentTable) {
        const payRes = await pool.query(
            `SELECT * FROM ${paymentTable}
             WHERE tenant_id = $1
             ORDER BY created_at DESC`,
            [tenantId]
        );

        payments = payRes.rows.map((p) => {
            const amount = Number(p.amount || 0);
            const type = String(p.payment_type || 'RENT').toUpperCase();
            const status = String(p.status || 'PAID').toUpperCase();

            if (status === 'PAID' || status === 'COMPLETED' || status === 'SUCCESS') {
                if (type === 'SECURITY') {
                    totalSecurityPaid += amount;
                } else {
                    totalRentPaid += amount;
                }
            }

            const rawDate = p.payment_date || p.paid_at || p.created_at;
            return {
                id: String(p.id),
                amount,
                paymentType: type,
                paymentMode: p.payment_mode || p.method || 'UPI',
                status,
                paymentDate:
                    rawDate instanceof Date
                        ? rawDate.toISOString().split('T')[0]
                        : rawDate
                            ? String(rawDate)
                            : '',
                remarks: p.remarks || p.notes || null,
            };
        });
    }

    const isBlocked = Boolean(row.is_blocked);
    const isActive = Boolean(row.is_active);

    return {
        id: String(row.id),
        userId: String(row.user_id),
        loginId: row.login_id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        isBlocked,
        isActive,
        approvalStatus: row.approval_status || 'APPROVED',
        status: isBlocked ? 'BLOCKED' : isActive ? 'ACTIVE' : 'INACTIVE',
        joiningDate:
            row.joining_date instanceof Date
                ? row.joining_date.toISOString().split('T')[0]
                : String(row.joining_date),
        createdAt: row.created_at.toISOString(),

        aadharNumber: row.aadhar_number || null,
        aadharDocUrl: row.aadhar_doc_url || null,
        permanentAddress: row.permanent_address || null,
        emergencyContact: row.emergency_contact || null,

        bedLabel: row.bed_label || null,
        property: row.property_id
            ? {
                id: String(row.property_id),
                name: row.pg_name,
                pgType: row.pg_type || null,
                city: row.pg_city || null,
                locality: row.pg_locality || null,
                address: row.pg_address || null,
            }
            : null,
        room: row.room_id
            ? {
                id: String(row.room_id),
                roomNumber: row.room_number,
                floorNumber: Number(row.floor_number || 0),
                roomType: row.room_type,
                rentAmount: Number(row.room_rent_amount || 0),
                securityDeposit: Number(row.room_security_deposit || 0),
                totalBeds: Number(row.total_beds || 0),
                occupiedBeds: Number(row.occupied_beds || 0),
            }
            : null,

        financials: {
            monthlyRent: Number(row.monthly_rent || 0),
            securityDeposit: Number(row.security_deposit || 0),
            totalRentPaid,
            totalSecurityPaid,
            payments,
        },
    };
};