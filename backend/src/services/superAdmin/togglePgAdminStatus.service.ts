// src/services/superAdmin/togglePgAdminStatus.service.ts
import  pool  from '../../config/db.js';
import type { ApprovalStatus } from '../../types/auth.types.js';
import type { AdminStatusAction } from '../../types/superAdmin.types.js';

export const togglePgAdminStatusService = async (
    adminId: number,
    action: AdminStatusAction
) => {
    const isSuspending = action === 'SUSPEND';
    const nextStatus: ApprovalStatus = isSuspending ? 'SUSPENDED' : 'APPROVED';
    const nextActive = !isSuspending;

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. PG Admin ka status update karo
        const userRes = await client.query<{
            id: number;
            name: string;
            email: string;
            is_active: boolean;
            approval_status: ApprovalStatus;
        }>(
            `UPDATE users
             SET approval_status = $1,
                 is_active = $2,
                 is_blocked = FALSE
             WHERE id = $3 AND role = 'ADMIN'
             RETURNING id, name, email, is_active, approval_status`,
            [nextStatus, nextActive, adminId]
        );

        const admin = userRes.rows[0];
        if (!admin) {
            await client.query('ROLLBACK');
            throw { statusCode: 404, message: 'PG Admin not found.' };
        }

        // 2. Suspend hone par saare active sessions revoke karo (instant logout)
        if (isSuspending) {
            await client.query('DELETE FROM user_sessions WHERE user_id = $1', [adminId]);
        }

        // 3. Public website par PG Admin ki properties hide/unhide karo
        const tableCheck = await client.query<{ exists: string | null }>(
            `SELECT to_regclass('public.pg_properties') AS exists`
        );

        if (tableCheck.rows[0]?.exists) {
            await client.query(
                `UPDATE pg_properties
                 SET is_active = $1
                 WHERE admin_id = $2`,
                [nextActive, adminId]
            );
        }

        await client.query('COMMIT');

        return {
            admin: {
                id: String(admin.id),
                name: admin.name,
                email: admin.email,
                isActive: admin.is_active,
                approvalStatus: admin.approval_status,
            },
        };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};