// src/services/pgAdmin/properties/updatePgRoom.service.ts
import  pool  from '../../../config/db.js';
import { deleteStoredImages } from '../../../utils/imageUpload.util.js';
import type { UpdatePgRoomInput } from '../../../types/pgAdminProperty.types.js';

export const updatePgRoomService = async (
    adminId: number,
    propertyId: number,
    roomId: number,
    input: UpdatePgRoomInput
) => {
    // 1. Verify PG ownership + fetch existing room
    const roomRes = await pool.query<{
        id: number;
        property_id: number;
        room_number: string;
        floor_number: number;
        room_type: string;
        rent_amount: string;
        security_deposit: string;
        total_beds: number;
        occupied_beds: number;
        amenities: string[] | null;
        images: string[] | null;
        is_available: boolean;
        created_at: Date;
    }>(
        `SELECT r.*
         FROM pg_rooms r
         INNER JOIN pg_properties p ON r.property_id = p.id
         WHERE r.id = $1 AND r.property_id = $2 AND p.admin_id = $3`,
        [roomId, propertyId, adminId]
    );

    const existing = roomRes.rows[0];
    if (!existing) {
        throw {
            statusCode: 404,
            message: 'Room not found or you do not have permission to edit it.',
        };
    }

    // 2. Duplicate room number check (agar room number change kiya gaya hai)
    if (
        input.roomNumber !== undefined &&
        input.roomNumber.trim().toLowerCase() !== existing.room_number.toLowerCase()
    ) {
        const dupCheck = await pool.query<{ id: number }>(
            `SELECT id FROM pg_rooms
             WHERE property_id = $1 AND LOWER(room_number) = LOWER($2) AND id <> $3`,
            [propertyId, input.roomNumber.trim(), roomId]
        );
        if (dupCheck.rows.length > 0) {
            throw {
                statusCode: 409,
                message: `Room ${input.roomNumber} already exists in this PG.`,
            };
        }
    }

    // 3. Total beds occupied beds se kam nahi ho sakti
    const nextTotalBeds = input.totalBeds ?? existing.total_beds;
    if (nextTotalBeds < existing.occupied_beds) {
        throw {
            statusCode: 400,
            message: `Total beds (${nextTotalBeds}) cannot be less than currently occupied beds (${existing.occupied_beds}).`,
        };
    }

    // 4. Image merge + removed images cleanup list
    const oldImages = existing.images || [];
    const retained =
        input.retainedImages !== undefined
            ? input.retainedImages.filter((url) => oldImages.includes(url))
            : oldImages;
    const added = input.newImages || [];
    const finalImages = [...retained, ...added];
    const removedImages = oldImages.filter((url) => !retained.includes(url));

    const updatedRes = await pool.query<{
        id: number;
        property_id: number;
        room_number: string;
        floor_number: number;
        room_type: string;
        rent_amount: string;
        security_deposit: string;
        total_beds: number;
        occupied_beds: number;
        amenities: string[] | null;
        images: string[] | null;
        is_available: boolean;
        created_at: Date;
    }>(
        `UPDATE pg_rooms
         SET room_number = $1,
             floor_number = $2,
             room_type = $3,
             rent_amount = $4,
             security_deposit = $5,
             total_beds = $6,
             amenities = $7,
             images = $8,
             is_available = $9
         WHERE id = $10 AND property_id = $11
         RETURNING *`,
        [
            input.roomNumber !== undefined ? input.roomNumber.trim() : existing.room_number,
            input.floorNumber ?? existing.floor_number,
            input.roomType ?? existing.room_type,
            input.rentAmount ?? Number(existing.rent_amount),
            input.securityDeposit ?? Number(existing.security_deposit),
            nextTotalBeds,
            input.amenities ?? existing.amenities ?? [],
            finalImages,
            input.isAvailable !== undefined ? input.isAvailable : existing.is_available,
            roomId,
            propertyId,
        ]
    );

    if (removedImages.length > 0) {
        await deleteStoredImages(removedImages);
    }

    const row = updatedRes.rows[0];
    return {
        id: String(row.id),
        propertyId: String(row.property_id),
        roomNumber: row.room_number,
        floorNumber: row.floor_number,
        roomType: row.room_type,
        rentAmount: Number(row.rent_amount),
        securityDeposit: Number(row.security_deposit),
        totalBeds: row.total_beds,
        occupiedBeds: row.occupied_beds,
        availableBeds: Math.max(0, row.total_beds - row.occupied_beds),
        amenities: row.amenities || [],
        images: row.images || [],
        isAvailable: row.is_available,
        createdAt: row.created_at.toISOString(),
    };
};