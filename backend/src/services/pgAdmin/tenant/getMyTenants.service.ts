// src/services/pgAdmin/tenant/getMyTenants.service.ts
import pool from '../../../config/db.js';
import type { AdminTenantItem } from '../../../types/pgAdminTenant.types.js';

export const getMyTenantsService = async (
    adminId: number
): Promise<AdminTenantItem[]> => {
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
            p.name AS pg_name,
            r.room_number
        FROM tenant_profiles tp
        INNER JOIN users u ON tp.user_id = u.id
        LEFT JOIN pg_properties p ON tp.property_id = p.id
        LEFT JOIN pg_rooms r ON tp.room_id = r.id
        WHERE tp.admin_id = $1 AND u.role = 'TENANT'
        ORDER BY tp.created_at DESC
    `;

    const { rows } = await pool.query(query, [adminId]);

    return rows.map((row) => {
        const isBlocked = Boolean(row.is_blocked);
        const isActive = Boolean(row.is_active);

        return {
            id: String(row.id),
            userId: String(row.user_id),
            loginId: row.login_id,
            name: row.name,
            email: row.email,
            phone: row.phone,
            propertyId: row.property_id ? String(row.property_id) : null,
            pgName: row.pg_name || null,
            roomId: row.room_id ? String(row.room_id) : null,
            roomNumber: row.room_number || null,
            bedLabel: row.bed_label || null,
            aadharNumber: row.aadhar_number || null,
            aadharDocUrl: row.aadhar_doc_url || null,
            permanentAddress: row.permanent_address || null,
            emergencyContact: row.emergency_contact || null,
            monthlyRent: Number(row.monthly_rent || 0),
            securityDeposit: Number(row.security_deposit || 0),
            joiningDate:
                row.joining_date instanceof Date
                    ? row.joining_date.toISOString().split('T')[0]
                    : String(row.joining_date),
            isBlocked,
            isActive,
            status: isBlocked ? 'BLOCKED' : isActive ? 'ACTIVE' : 'INACTIVE',
            createdAt: row.created_at.toISOString(),
        };
    });
};