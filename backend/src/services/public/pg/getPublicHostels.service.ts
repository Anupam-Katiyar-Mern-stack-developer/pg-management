// src/services/public/pg/getPublicHostels.service.ts
import pool from '../../../config/db.js';
import type {
    GetPublicHostelsFilters,
    PublicHostelItem,
} from '../../../types/publicPg.types.js';

const parseStringArray = (raw: unknown): string[] => {
    if (Array.isArray(raw)) {
        return raw.map((item) => String(item)).filter(Boolean);
    }
    if (typeof raw === 'string' && raw.trim() !== '') {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item)).filter(Boolean);
            }
        } catch {
            return raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
    }
    return [];
};

export const getPublicHostelsService = async (
    filters?: GetPublicHostelsFilters
): Promise<{
    cities: string[];
    hostels: PublicHostelItem[];
}> => {
    const conditions: string[] = [
        'p.is_active = TRUE',
        'u.is_blocked = FALSE',
        "COALESCE(u.approval_status, 'APPROVED') = 'APPROVED'",
        'r.is_available = TRUE',
        'r.occupied_beds < r.total_beds',
    ];
    const values: any[] = [];

    if (filters?.search?.trim()) {
        values.push(`%${filters.search.trim().toLowerCase()}%`);
        conditions.push(`(
            LOWER(p.name) LIKE $${values.length}
            OR LOWER(COALESCE(p.city, '')) LIKE $${values.length}
            OR LOWER(COALESCE(p.locality, '')) LIKE $${values.length}
            OR LOWER(COALESCE(p.address, '')) LIKE $${values.length}
        )`);
    }

    if (filters?.city?.trim() && filters.city.toUpperCase() !== 'ALL') {
        values.push(filters.city.trim().toLowerCase());
        conditions.push(`LOWER(COALESCE(p.city, '')) = $${values.length}`);
    }

    if (filters?.pgType?.trim() && filters.pgType.toUpperCase() !== 'ALL') {
        values.push(filters.pgType.trim().toUpperCase());
        conditions.push(`UPPER(COALESCE(p.pg_type, '')) = $${values.length}`);
    }

    const havingConditions: string[] = [
        'COUNT(r.id) > 0',
        'COALESCE(SUM(r.total_beds - r.occupied_beds), 0) > 0',
    ];

    if (
        filters?.maxBudget !== undefined &&
        !Number.isNaN(Number(filters.maxBudget)) &&
        Number(filters.maxBudget) > 0
    ) {
        values.push(Number(filters.maxBudget));
        havingConditions.push(`MIN(r.rent_amount) <= $${values.length}`);
    }

    const query = `
        SELECT
            p.id,
            p.name,
            p.pg_type,
            p.city,
            p.locality,
            p.address,
            p.amenities,
            COALESCE(to_jsonb(p)->>'description', '') AS description,
            COALESCE(
                to_jsonb(p)->'images',
                to_jsonb(p)->'image_urls',
                '[]'::jsonb
            ) AS images_json,
            COALESCE(
                to_jsonb(p)->>'cover_image',
                to_jsonb(p)->>'image_url',
                ''
            ) AS cover_image,
            u.name AS owner_name,
            u.phone AS owner_phone,
            COUNT(r.id) AS vacant_rooms_count,
            COALESCE(SUM(r.total_beds - r.occupied_beds), 0) AS total_vacant_beds,
            COALESCE(MIN(r.rent_amount), 0) AS starting_rent,
            COALESCE(MAX(r.rent_amount), 0) AS max_rent
        FROM pg_properties p
        INNER JOIN users u ON p.admin_id = u.id
        INNER JOIN pg_rooms r
            ON r.property_id = p.id
            AND r.is_available = TRUE
            AND r.occupied_beds < r.total_beds
        WHERE ${conditions.join(' AND ')}
        GROUP BY p.id, u.id
        HAVING ${havingConditions.join(' AND ')}
        ORDER BY total_vacant_beds DESC, p.created_at DESC
    `;

    // Available cities list (only from hostels that actually have vacant beds)
    const citiesQuery = `
        SELECT DISTINCT TRIM(p.city) AS city
        FROM pg_properties p
        INNER JOIN users u ON p.admin_id = u.id
        INNER JOIN pg_rooms r
            ON r.property_id = p.id
            AND r.is_available = TRUE
            AND r.occupied_beds < r.total_beds
        WHERE p.is_active = TRUE
          AND u.is_blocked = FALSE
          AND COALESCE(u.approval_status, 'APPROVED') = 'APPROVED'
          AND p.city IS NOT NULL
          AND TRIM(p.city) <> ''
        ORDER BY city ASC
    `;

    const [hostelsRes, citiesRes] = await Promise.all([
        pool.query(query, values),
        pool.query<{ city: string }>(citiesQuery),
    ]);

    const hostels: PublicHostelItem[] = hostelsRes.rows.map((row) => {
        const parsedImages = parseStringArray(row.images_json);
        if (parsedImages.length === 0 && row.cover_image) {
            parsedImages.push(String(row.cover_image));
        }

        return {
            id: String(row.id),
            name: row.name,
            pgType: row.pg_type || null,
            city: row.city || null,
            locality: row.locality || null,
            address: row.address || null,
            description: row.description || null,
            amenities: parseStringArray(row.amenities),
            images: parsedImages,
            vacantRoomsCount: Number(row.vacant_rooms_count || 0),
            totalVacantBeds: Number(row.total_vacant_beds || 0),
            startingRent: Number(row.starting_rent || 0),
            maxRent: Number(row.max_rent || 0),
            owner: {
                name: row.owner_name,
                phone: row.owner_phone,
            },
        };
    });

    return {
        cities: citiesRes.rows.map((c) => c.city),
        hostels,
    };
};