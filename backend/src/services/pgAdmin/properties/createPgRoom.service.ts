// src/services/pgAdmin/properties/createPgRoom.service.ts
import  pool  from '../../../config/db.js';
import type { CreatePgRoomInput } from '../../../types/pgAdminProperty.types.js';

export const createPgRoomService = async (
    adminId: number,
    input: CreatePgRoomInput
) => {
    // 1. Verify karo ki ye PG isi logged-in PG Admin ka hai
    const pgCheck = await pool.query<{ id: number }>(
        `SELECT id FROM pg_properties WHERE id = $1 AND admin_id = $2`,
        [input.propertyId, adminId]
    );

    if (pgCheck.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'PG property not found or you do not have permission to add rooms here.',
        };
    }

    // 2. Duplicate room number check same PG ke andar
    const dupCheck = await pool.query<{ id: number }>(
        `SELECT id FROM pg_rooms WHERE property_id = $1 AND LOWER(room_number) = LOWER($2)`,
        [input.propertyId, input.roomNumber.trim()]
    );

    if (dupCheck.rows.length > 0) {
        throw {
            statusCode: 409,
            message: `Room ${input.roomNumber} already exists in this PG.`,
        };
    }

    // 3. Room insert karo
    const insertRes = await pool.query<{
        id: number;
        property_id: number;
        room_number: string;
        floor_number: number;
        room_type: string;
        rent_amount: string;
        security_deposit: string;
        total_beds: number;
        occupied_beds: number;
        amenities: string[];
        images: string[];
        is_available: boolean;
        created_at: Date;
    }>(
        `INSERT INTO pg_rooms (
            property_id, room_number, floor_number, room_type, rent_amount,
            security_deposit, total_beds, occupied_beds, amenities, images, is_available
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, 0, $8, $9, TRUE)
         RETURNING *`,
        [
            input.propertyId,
            input.roomNumber.trim(),
            input.floorNumber,
            input.roomType,
            input.rentAmount,
            input.securityDeposit,
            input.totalBeds,
            input.amenities,
            input.images,
        ]
    );

    const row = insertRes.rows[0];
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