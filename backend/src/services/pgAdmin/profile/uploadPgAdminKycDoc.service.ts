// src/services/pgAdmin/profile/uploadPgAdminKycDoc.service.ts
import pool from '../../../config/db.js';
import {
    processAndUploadImages,
    deleteStoredImages,
} from '../../../utils/imageUpload.util.js';
import type {
    AdminKycDocumentItem,
    UploadAdminKycInput,
} from '../../../types/pgAdminProfile.types.js';

export const uploadPgAdminKycDocService = async (
    adminId: number,
    input: UploadAdminKycInput
): Promise<AdminKycDocumentItem[]> => {
    if (!input.files || input.files.length === 0) {
        throw {
            statusCode: 400,
            message: 'Please select at least one ID document image to upload.',
        };
    }

    // 1. ImageKit par upload karein
    const uploadedUrls = await processAndUploadImages(input.files, 'admins');
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const insertedDocs: AdminKycDocumentItem[] = [];
        const docType = (input.docType || 'ID_PROOF').trim().toUpperCase();
        const docNumber = input.docNumber?.trim() || null;

        for (const url of uploadedUrls) {
            const insertRes = await client.query<{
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
                `INSERT INTO admin_documents (
                    admin_id, doc_type, doc_number, doc_url, verification_status
                 )
                 VALUES ($1, $2, $3, $4, 'PENDING')
                 RETURNING *`,
                [adminId, docType, docNumber, url]
            );

            const row = insertRes.rows[0];
            insertedDocs.push({
                id: String(row.id),
                adminId: String(row.admin_id),
                docType: row.doc_type,
                docNumber: row.doc_number,
                docUrl: row.doc_url,
                verificationStatus: row.verification_status,
                rejectionReason: row.rejection_reason,
                uploadedAt: row.uploaded_at.toISOString(),
                verifiedAt: null,
            });
        }

        // Agar admin pehle REJECTED tha toh naya doc upload karne par status wapas PENDING karein
        await client.query(
            `UPDATE users
             SET approval_status = CASE
                 WHEN approval_status = 'REJECTED' THEN 'PENDING'
                 ELSE approval_status
             END
             WHERE id = $1 AND role = 'ADMIN'`,
            [adminId]
        );

        await client.query('COMMIT');
        return insertedDocs;
    } catch (error) {
        await client.query('ROLLBACK');
        if (uploadedUrls.length > 0) {
            await deleteStoredImages(uploadedUrls);
        }
        throw error;
    } finally {
        client.release();
    }
};

export const deletePgAdminKycDocService = async (
    adminId: number,
    docId: number
): Promise<{ docId: string }> => {
    const docRes = await pool.query<{
        id: number;
        doc_url: string;
        verification_status: string;
    }>(
        `SELECT id, doc_url, verification_status
         FROM admin_documents
         WHERE id = $1 AND admin_id = $2`,
        [docId, adminId]
    );

    if (docRes.rows.length === 0) {
        throw { statusCode: 404, message: 'Document not found.' };
    }

    if (docRes.rows[0].verification_status === 'APPROVED') {
        throw {
            statusCode: 400,
            message: 'Approved documents cannot be deleted.',
        };
    }

    await pool.query(`DELETE FROM admin_documents WHERE id = $1`, [docId]);
    await deleteStoredImages([docRes.rows[0].doc_url]);

    return { docId: String(docId) };
};