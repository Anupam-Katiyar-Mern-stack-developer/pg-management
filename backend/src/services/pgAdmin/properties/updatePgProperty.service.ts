// src/services/pgAdmin/properties/updatePgProperty.service.ts
import  pool  from '../../../config/db.js';
import { deleteStoredImages } from '../../../utils/imageUpload.util.js';
import type { UpdatePgPropertyInput } from '../../../types/pgAdminProperty.types.js';

export const updatePgPropertyService = async (
    adminId: number,
    propertyId: number,
    input: UpdatePgPropertyInput
) => {
    // 1. Check ownership + fetch existing record
    const existingRes = await pool.query<{
        id: number;
        admin_id: number;
        name: string;
        pg_type: string;
        city: string;
        locality: string | null;
        address: string | null;
        description: string | null;
        amenities: string[] | null;
        images: string[] | null;
        is_active: boolean;
        created_at: Date;
    }>(
        `SELECT * FROM pg_properties WHERE id = $1 AND admin_id = $2`,
        [propertyId, adminId]
    );

    const existing = existingRes.rows[0];
    if (!existing) {
        throw {
            statusCode: 404,
            message: 'PG property not found or you do not have permission to edit it.',
        };
    }

    const oldImages = existing.images || [];
    const retained =
        input.retainedImages !== undefined
            ? input.retainedImages.filter((url) => oldImages.includes(url))
            : oldImages;
    const added = input.newImages || [];
    const finalImages = [...retained, ...added];

    // Jo purani images retained list mein nahi hain, unhe storage se delete karenge
    const removedImages = oldImages.filter((url) => !retained.includes(url));

    const updatedRes = await pool.query<{
        id: number;
        admin_id: number;
        name: string;
        pg_type: string;
        city: string;
        locality: string | null;
        address: string | null;
        description: string | null;
        amenities: string[] | null;
        images: string[] | null;
        is_active: boolean;
        created_at: Date;
    }>(
        `UPDATE pg_properties
         SET name = $1,
             pg_type = $2,
             city = $3,
             locality = $4,
             address = $5,
             description = $6,
             amenities = $7,
             images = $8,
             is_active = $9
         WHERE id = $10 AND admin_id = $11
         RETURNING *`,
        [
            input.name !== undefined ? input.name.trim() : existing.name,
            input.pgType ?? existing.pg_type,
            input.city !== undefined ? input.city.trim() : existing.city,
            input.locality !== undefined ? input.locality.trim() || null : existing.locality,
            input.address !== undefined ? input.address.trim() : existing.address,
            input.description !== undefined
                ? input.description.trim() || null
                : existing.description,
            input.amenities ?? existing.amenities ?? [],
            finalImages,
            input.isActive !== undefined ? input.isActive : existing.is_active,
            propertyId,
            adminId,
        ]
    );

    // Purani hatayi gayi images clean karo
    if (removedImages.length > 0) {
        await deleteStoredImages(removedImages);
    }

    const row = updatedRes.rows[0];
    return {
        id: String(row.id),
        adminId: String(row.admin_id),
        name: row.name,
        pgType: row.pg_type,
        city: row.city,
        locality: row.locality,
        address: row.address,
        description: row.description,
        amenities: row.amenities || [],
        images: row.images || [],
        isActive: row.is_active,
        createdAt: row.created_at.toISOString(),
    };
};