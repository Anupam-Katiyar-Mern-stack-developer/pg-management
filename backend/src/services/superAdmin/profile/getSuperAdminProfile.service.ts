// src/services/superAdmin/profile/getSuperAdminProfile.service.ts
import pool from '../../../config/db.js';
import type { SuperAdminProfileData } from '../../../types/superAdminProfile.types.js';

export const getSuperAdminProfileService = async (
    superAdminId: number
): Promise<SuperAdminProfileData> => {
    const { rows } = await pool.query<{
        id: number;
        login_id: string;
        name: string;
        email: string;
        phone: string;
        role: string;
        is_active: boolean;
        approval_status: string;
        created_at: Date;
    }>(
        `SELECT id, login_id, name, email, phone, role,
                is_active, approval_status, created_at
         FROM users
         WHERE id = $1 AND role = 'SUPER_ADMIN'
         LIMIT 1`,
        [superAdminId]
    );

    if (rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Super Admin profile not found.',
        };
    }

    const user = rows[0];

    return {
        id: String(user.id),
        loginId: user.login_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: Boolean(user.is_active),
        approvalStatus: user.approval_status || 'APPROVED',
        createdAt: user.created_at.toISOString(),
    };
};