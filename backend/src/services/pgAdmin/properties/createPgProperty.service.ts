// src/services/pgAdmin/properties/createPgProperty.service.ts
import  pool  from '../../../config/db.js';
import type { CreatePgPropertyInput } from '../../../types/pgAdminProperty.types.js';

export const createPgPropertyService = async (
    adminId: number,
    input: CreatePgPropertyInput
) => {
    // 1. Check Super Admin ne kitne PGs allow kiye hain
    const permRes = await pool.query<{ allowed_pg_count: number }>(
        `SELECT allowed_pg_count FROM admin_permissions WHERE admin_id = $1`,
        [adminId]
    );
    const allowedLimit = permRes.rows[0]?.allowed_pg_count ?? 1;

    const countRes = await pool.query<{ total: string }>(
        `SELECT COUNT(*)::text AS total FROM pg_properties WHERE admin_id = $1`,
        [adminId]
    );
    const currentCount = Number(countRes.rows[0]?.total || 0);

    if (currentCount >= allowedLimit) {
        throw {
            statusCode: 403,
            message: `PG limit reached (${currentCount}/${allowedLimit}). Contact Super Admin to increase your PG limit.`,
        };
    }

    // 2. Naya PG insert karo (.webp URLs ke sath)
    const insertRes = await pool.query<{
        id: number;
        admin_id: number;
        name: string;
        pg_type: string;
        city: string;
        locality: string | null;
        address: string | null;
        description: string | null;
        amenities: string[];
        images: string[];
        is_active: boolean;
        created_at: Date;
    }>(
        `INSERT INTO pg_properties (
            admin_id, name, pg_type, city, locality, address, description, amenities, images, is_active
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
         RETURNING *`,
        [
            adminId,
            input.name.trim(),
            input.pgType,
            input.city.trim(),
            input.locality?.trim() || null,
            input.address.trim(),
            input.description?.trim() || null,
            input.amenities,
            input.images,
        ]
    );

    const row = insertRes.rows[0];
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