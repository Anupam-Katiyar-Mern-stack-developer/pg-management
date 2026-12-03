// src/services/superAdmin/rejectPgAdmin.service.ts
import  pool  from '../../config/db.js';
import { sendAdminRejectionEmail } from '../../utils/mailer.util.js';

export const rejectPgAdminService = async (adminId: number, reason?: string) => {
    const result = await pool.query<{
        id: number;
        name: string;
        email: string;
        approval_status: string;
    }>(
        `UPDATE users
         SET approval_status = 'REJECTED',
             is_active = FALSE
         WHERE id = $1 AND role = 'ADMIN'
         RETURNING id, name, email, approval_status`,
        [adminId]
    );

    const admin = result.rows[0];
    if (!admin) {
        throw { statusCode: 404, message: 'PG Admin not found.' };
    }

    // Active sessions clear karo
    await pool.query('DELETE FROM user_sessions WHERE user_id = $1', [adminId]);

    let emailSent = true;
    try {
        await sendAdminRejectionEmail(admin.email, admin.name, reason);
    } catch (mailErr) {
        emailSent = false;
        console.error('Rejection email failed to send:', mailErr);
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