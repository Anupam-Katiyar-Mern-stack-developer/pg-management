// src/services/pgAdmin/properties/deletePgProperty.service.ts
import  pool  from '../../../config/db.js';
import { deleteStoredImages } from '../../../utils/imageUpload.util.js';

export const deletePgPropertyService = async (
    adminId: number,
    propertyId: number
): Promise<void> => {
    // 1. PG verify karo aur uski images fetch karo
    const pgRes = await pool.query<{ id: number; images: string[] | null }>(
        `SELECT id, images FROM pg_properties WHERE id = $1 AND admin_id = $2`,
        [propertyId, adminId]
    );

    const pg = pgRes.rows[0];
    if (!pg) {
        throw {
            statusCode: 404,
            message: 'PG property not found or you do not have permission to delete it.',
        };
    }

    // 2. Check karo ki kisi room mein active tenant toh nahi hai
    const roomsRes = await pool.query<{
        id: number;
        occupied_beds: number;
        images: string[] | null;
    }>(
        `SELECT id, occupied_beds, images FROM pg_rooms WHERE property_id = $1`,
        [propertyId]
    );

    const hasOccupiedRoom = roomsRes.rows.some((r) => r.occupied_beds > 0);
    if (hasOccupiedRoom) {
        throw {
            statusCode: 400,
            message:
                'Cannot delete this PG while tenants are still assigned to its rooms. Remove or shift tenants first.',
        };
    }

    // 3. Collect all images (PG + all its Rooms)
    const allImagesToDelete: string[] = [
        ...(pg.images || []),
        ...roomsRes.rows.flatMap((r) => r.images || []),
    ];

    // 4. DB se PG delete karo (pg_rooms cascade se delete ho jayenge)
    await pool.query(`DELETE FROM pg_properties WHERE id = $1 AND admin_id = $2`, [
        propertyId,
        adminId,
    ]);

    // 5. Storage se saari images clean karo
    if (allImagesToDelete.length > 0) {
        await deleteStoredImages(allImagesToDelete);
    }
};