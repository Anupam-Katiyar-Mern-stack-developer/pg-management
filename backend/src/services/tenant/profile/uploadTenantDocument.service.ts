// src/services/tenant/profile/uploadTenantDocument.service.ts
import pool from '../../../config/db.js';
import {
    processAndUploadImages,
    deleteStoredImages,
} from '../../../utils/imageUpload.util.js';
import type { TenantUploadedDocumentItem } from '../../../types/tenantProfile.types.js';

export const uploadTenantDocumentService = async (
    tenantUserId: number,
    files: Express.Multer.File[]
): Promise<{
    aadharDocUrl: string;
    documents: TenantUploadedDocumentItem[];
}> => {
    if (!files || files.length === 0) {
        throw {
            statusCode: 400,
            message: 'Please select an ID proof image to upload.',
        };
    }

    const existingRes = await pool.query<{
        id: number;
        aadhar_doc_url: string | null;
    }>(
        `SELECT id, aadhar_doc_url
         FROM tenant_profiles
         WHERE user_id = $1
         LIMIT 1`,
        [tenantUserId]
    );

    if (existingRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant profile not found.',
        };
    }

    const profile = existingRes.rows[0];
    const oldDocUrl = profile.aadhar_doc_url;

    // Upload new ID proof to ImageKit under 'tenants' folder
    const uploadedUrls = await processAndUploadImages(files, 'tenants');
    const newDocUrl = uploadedUrls[0];

    try {
        await pool.query(
            `UPDATE tenant_profiles
             SET aadhar_doc_url = $1
             WHERE id = $2`,
            [newDocUrl, profile.id]
        );

        // Delete older image if replacing an existing document
        if (oldDocUrl && oldDocUrl !== newDocUrl) {
            await deleteStoredImages([oldDocUrl]);
        }

        const nowIso = new Date().toISOString();

        return {
            aadharDocUrl: newDocUrl,
            documents: [
                {
                    id: `kyc-${profile.id}`,
                    docType: 'Government ID / Aadhaar Proof',
                    docUrl: newDocUrl,
                    uploadedAt: nowIso,
                },
            ],
        };
    } catch (error) {
        if (uploadedUrls.length > 0) {
            await deleteStoredImages(uploadedUrls);
        }
        throw error;
    }
};