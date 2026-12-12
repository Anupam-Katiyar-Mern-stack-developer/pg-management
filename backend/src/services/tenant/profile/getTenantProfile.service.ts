// src/services/tenant/profile/getTenantProfile.service.ts
import pool from '../../../config/db.js';
import type {
    TenantProfileData,
    TenantUploadedDocumentItem,
} from '../../../types/tenantProfile.types.js';

export const getTenantProfileService = async (
    tenantUserId: number
): Promise<TenantProfileData> => {
    const query = `
        SELECT
            tp.id AS profile_id,
            tp.user_id,
            tp.bed_label,
            tp.aadhar_doc_url,
            tp.monthly_rent,
            tp.security_deposit,
            tp.joining_date,
            tp.created_at AS profile_created_at,

            u.login_id,
            u.name,
            u.email,
            u.phone,
            u.role,
            u.is_active,
            u.is_blocked,
            u.created_at,

            p.name AS pg_name,
            p.pg_type,
            p.city AS pg_city,
            p.locality AS pg_locality,
            p.address AS pg_address,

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

    const { rows } = await pool.query(query, [tenantUserId]);

    if (rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant profile not found.',
        };
    }

    const row = rows[0];
    const isBlocked = Boolean(row.is_blocked);
    const isActive = Boolean(row.is_active);

    const createdAtIso =
        row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at);

    // Format uploaded document(s) cleanly from aadhar_doc_url
    const documents: TenantUploadedDocumentItem[] = [];
    if (row.aadhar_doc_url && String(row.aadhar_doc_url).trim() !== '') {
        const rawUrl = String(row.aadhar_doc_url).trim();
        documents.push({
            id: `kyc-${row.profile_id}`,
            docType: 'Government ID / Aadhaar Proof',
            docUrl: rawUrl,
            uploadedAt: createdAtIso,
        });
    }

    return {
        profileId: String(row.profile_id),
        userId: String(row.user_id),
        loginId: row.login_id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        role: row.role,
        status: isBlocked ? 'BLOCKED' : isActive ? 'ACTIVE' : 'INACTIVE',
        joiningDate:
            row.joining_date instanceof Date
                ? row.joining_date.toISOString().split('T')[0]
                : String(row.joining_date),
        createdAt: createdAtIso,
        monthlyRent: Number(row.monthly_rent || 0),
        securityDeposit: Number(row.security_deposit || 0),
        aadharDocUrl: row.aadhar_doc_url || null,
        documents,
        stayInfo: {
            pgName: row.pg_name || null,
            pgType: row.pg_type || null,
            city: row.pg_city || null,
            locality: row.pg_locality || null,
            address: row.pg_address || null,
            roomNumber: row.room_number || null,
            floorNumber:
                row.floor_number !== null && row.floor_number !== undefined
                    ? Number(row.floor_number)
                    : null,
            roomType: row.room_type || null,
            bedLabel: row.bed_label || null,
        },
        pgAdmin: row.admin_name
            ? {
                name: row.admin_name,
                phone: row.admin_phone || '',
                email: row.admin_email || '',
            }
            : null,
    };
};