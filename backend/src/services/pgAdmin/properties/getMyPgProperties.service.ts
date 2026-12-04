// src/services/pgAdmin/properties/getMyPgProperties.service.ts
import pool  from '../../../config/db.js';
import type {
    PgGenderType,
    PgPropertyWithRooms,
    PgRoomItem,
    RoomSharingType,
} from '../../../types/pgAdminProperty.types.js';

interface PgDbRow {
    id: number;
    admin_id: number;
    name: string;
    pg_type: PgGenderType;
    city: string;
    locality: string | null;
    address: string | null;
    description: string | null;
    amenities: string[] | null;
    images: string[] | null;
    is_active: boolean;
    created_at: Date;
}

interface RoomDbRow {
    id: number;
    property_id: number;
    room_number: string;
    floor_number: number;
    room_type: RoomSharingType;
    rent_amount: string;
    security_deposit: string;
    total_beds: number;
    occupied_beds: number;
    amenities: string[] | null;
    images: string[] | null;
    is_available: boolean;
    created_at: Date;
}

export const getMyPgPropertiesService = async (
    adminId: number
): Promise<{ allowedPgCount: number; properties: PgPropertyWithRooms[] }> => {
    const permRes = await pool.query<{ allowed_pg_count: number }>(
        `SELECT allowed_pg_count FROM admin_permissions WHERE admin_id = $1`,
        [adminId]
    );
    const allowedPgCount = permRes.rows[0]?.allowed_pg_count ?? 1;

    const pgRes = await pool.query<PgDbRow>(
        `SELECT * FROM pg_properties WHERE admin_id = $1 ORDER BY created_at DESC`,
        [adminId]
    );

    if (pgRes.rows.length === 0) {
        return { allowedPgCount, properties: [] };
    }

    const pgIds = pgRes.rows.map((p) => p.id);
    const roomsRes = await pool.query<RoomDbRow>(
        `SELECT * FROM pg_rooms
         WHERE property_id = ANY($1::int[])
         ORDER BY floor_number ASC, room_number ASC`,
        [pgIds]
    );

    const roomsByPg = new Map<number, PgRoomItem[]>();
    for (const r of roomsRes.rows) {
        const list = roomsByPg.get(r.property_id) ?? [];
        list.push({
            id: String(r.id),
            propertyId: String(r.property_id),
            roomNumber: r.room_number,
            floorNumber: r.floor_number,
            roomType: r.room_type,
            rentAmount: Number(r.rent_amount),
            securityDeposit: Number(r.security_deposit),
            totalBeds: r.total_beds,
            occupiedBeds: r.occupied_beds,
            availableBeds: Math.max(0, r.total_beds - r.occupied_beds),
            amenities: r.amenities || [],
            images: r.images || [],
            isAvailable: r.is_available,
            createdAt: r.created_at.toISOString(),
        });
        roomsByPg.set(r.property_id, list);
    }

    const properties: PgPropertyWithRooms[] = pgRes.rows.map((pg) => {
        const rooms = roomsByPg.get(pg.id) ?? [];
        const totalBeds = rooms.reduce((sum, r) => sum + r.totalBeds, 0);
        const occupiedBeds = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);

        return {
            id: String(pg.id),
            adminId: String(pg.admin_id),
            name: pg.name,
            pgType: pg.pg_type || 'CO_ED',
            city: pg.city,
            locality: pg.locality,
            address: pg.address,
            description: pg.description,
            amenities: pg.amenities || [],
            images: pg.images || [],
            isActive: pg.is_active,
            totalRooms: rooms.length,
            totalBeds,
            occupiedBeds,
            availableBeds: Math.max(0, totalBeds - occupiedBeds),
            createdAt: pg.created_at.toISOString(),
            rooms,
        };
    });

    return { allowedPgCount, properties };
};