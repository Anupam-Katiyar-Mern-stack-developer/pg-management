// src/services/pgAdmin/profile/getPgAdminProfile.service.ts
import pool from '../../../config/db.js';
import type { PgAdminProfileData } from '../../../types/pgAdminProfile.types';

export const getPgAdminProfileService = async (
    adminId: number
): Promise<PgAdminProfileData> => {
    const [userRes, docsRes, issuesRes] = await Promise.all([
        pool.query<{
            id: number;
            login_id: string;
            name: string;
            email: string;
            phone: string;
            role: string;
            is_active: boolean;
            is_blocked: boolean;
            approval_status: 'PENDING' | 'APPROVED' | 'REJECTED';
            created_at: Date;
        }>(
            `SELECT id, login_id, name, email, phone, role,
                    is_active, is_blocked, approval_status, created_at
             FROM users
             WHERE id = $1 AND role = 'ADMIN'
             LIMIT 1`,
            [adminId]
        ),

        pool.query<{
            id: number;
            admin_id: number;
            doc_type: string;
            doc_number: string | null;
            doc_url: string;
            verification_status: 'PENDING' | 'APPROVED' | 'REJECTED';
            rejection_reason: string | null;
            uploaded_at: Date;
            verified_at: Date | null;
        }>(
            `SELECT * FROM admin_documents
             WHERE admin_id = $1
             ORDER BY uploaded_at DESC`,
            [adminId]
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
             WHERE admin_id = $1`,
            [adminId]
        ),
    ]);

    if (userRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'PG Admin profile not found.',
        };
    }

    const user = userRes.rows[0];
    const stats = issuesRes.rows[0];

    return {
        id: String(user.id),
        loginId: user.login_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: Boolean(user.is_active),
        isBlocked: Boolean(user.is_blocked),
        approvalStatus: user.approval_status || 'PENDING',
        createdAt: user.created_at.toISOString(),
        documents: docsRes.rows.map((doc) => ({
            id: String(doc.id),
            adminId: String(doc.admin_id),
            docType: doc.doc_type,
            docNumber: doc.doc_number,
            docUrl: doc.doc_url,
            verificationStatus: doc.verification_status,
            rejectionReason: doc.rejection_reason,
            uploadedAt: doc.uploaded_at.toISOString(),
            verifiedAt: doc.verified_at ? doc.verified_at.toISOString() : null,
        })),
        issueStats: {
            open: Number(stats?.open_count || 0),
            inProgress: Number(stats?.in_progress_count || 0),
            resolved: Number(stats?.resolved_count || 0),
        },
    };
};