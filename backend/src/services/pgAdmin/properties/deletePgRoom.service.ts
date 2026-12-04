// src/services/pgAdmin/properties/deletePgRoom.service.ts
import pool  from '../../../config/db.js';
import { deleteStoredImages } from '../../../utils/imageUpload.util.js';

export const deletePgRoomService = async (
    adminId: number,
    propertyId: number,
    roomId: number
): Promise<void> => {
    // 1. Verify ownership + fetch room
    const roomRes = await pool.query<{
        id: number;
        occupied_beds: number;
        images: string[] | null;
    }>(
        `SELECT r.id, r.occupied_beds, r.images
         FROM pg_rooms r
         INNER JOIN pg_properties p ON r.property_id = p.id
         WHERE r.id = $1 AND r.property_id = $2 AND p.admin_id = $3`,
        [roomId, propertyId, adminId]
    );

    const room = roomRes.rows[0];
    if (!room) {
        throw {
            statusCode: 404,
            message: 'Room not found or you do not have permission to delete it.',
        };
    }

    if (room.occupied_beds > 0) {
        throw {
            statusCode: 400,
            message:
                'Cannot delete an occupied room. Shift or remove active tenants from this room first.',
        };
    }

    // 2. Delete room from DB
    await pool.query(`DELETE FROM pg_rooms WHERE id = $1 AND property_id = $2`, [
        roomId,
        propertyId,
    ]);

    // 3. Storage se room ki saari images clean karo
    if (room.images && room.images.length > 0) {
        await deleteStoredImages(room.images);
    }
};