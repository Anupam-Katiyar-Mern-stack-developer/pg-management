// src/services/superAdmin/approvePgAdmin.service.ts
import pool  from '../../config/db.js';
import { sendAdminApprovalEmail } from '../../utils/mailer.util.js';

export const approvePgAdminService = async (adminId: number) => {
    const result = await pool.query<{
        id: number;
        name: string;
        email: string;
        approval_status: string;
    }>(
        `UPDATE users
         SET approval_status = 'APPROVED',
             is_active = TRUE,
             is_blocked = FALSE
         WHERE id = $1 AND role = 'ADMIN'
         RETURNING id, name, email, approval_status`,
        [adminId]
    );

    const admin = result.rows[0];
    if (!admin) {
        throw { statusCode: 404, message: 'PG Admin not found.' };
    }

    let emailSent = true;
    try {
        await sendAdminApprovalEmail(admin.email, admin.name);
    } catch (mailErr) {
        emailSent = false;
        console.error('Approval email failed to send:', mailErr);
    }

    return {
        admin: {
            id: String(admin.id),
            name: admin.name,
            email: admin.email,
            approvalStatus: admin.approval_status,
        },
        emailSent,
    };
};