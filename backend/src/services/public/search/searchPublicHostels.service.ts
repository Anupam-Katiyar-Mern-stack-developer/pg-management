// src/services/public/search/searchPublicHostels.service.ts
import pool from '../../../config/db.js';
import type {
    PublicSearchQueryParams,
    PublicSearchResponse,
    SearchHostelCardItem,
    SearchSortOption,
} from '../../../types/publicSearch.types.js';

const ALLOWED_SORT_OPTIONS: SearchSortOption[] = [
    'VACANT_BEDS',
    'PRICE_LOW',
    'PRICE_HIGH',
    'NEWEST',
];

const parseStringArray = (raw: unknown): string[] => {
    if (Array.isArray(raw)) {
        return raw.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof raw === 'string' && raw.trim() !== '') {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item).trim()).filter(Boolean);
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

const normalizePgType = (raw?: string): string => {
    if (!raw) return 'ALL';
    const upper = raw.trim().toUpperCase().replace('-', '_');
    if (['BOYS', 'GIRLS', 'CO_LIVING'].includes(upper)) {
        return upper;
    }
    return 'ALL';
};

export const searchPublicHostelsService = async (
    params: PublicSearchQueryParams
): Promise<PublicSearchResponse> => {
    // 1. Sanitize Pagination & Sort Params
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(params.limit) || 9));
    const offset = (page - 1) * limit;

    const rawSort = (params.sortBy || 'VACANT_BEDS').toUpperCase() as SearchSortOption;
    const sortBy: SearchSortOption = ALLOWED_SORT_OPTIONS.includes(rawSort)
        ? rawSort
        : 'VACANT_BEDS';

    const q = params.q?.trim() || '';
    const city = params.city?.trim() || '';
    const pgType = normalizePgType(params.pgType);
    const sharingType = params.sharingType?.trim() || '';
    const minBudget =
        params.minBudget !== undefined &&
        !Number.isNaN(Number(params.minBudget)) &&
        Number(params.minBudget) > 0
            ? Number(params.minBudget)
            : null;
    const maxBudget =
        params.maxBudget !== undefined &&
        !Number.isNaN(Number(params.maxBudget)) &&
        Number(params.maxBudget) > 0
            ? Number(params.maxBudget)
            : null;
    const amenities = Array.isArray(params.amenities)
        ? params.amenities.map((a) => a.trim()).filter(Boolean)
        : [];

    // 2. Base WHERE Conditions (Only active, approved PGs with vacant rooms)
    const conditions: string[] = [
        'p.is_active = TRUE',
        'u.is_blocked = FALSE',
        "COALESCE(u.approval_status, 'APPROVED') = 'APPROVED'",
        'r.is_available = TRUE',
        'r.occupied_beds < r.total_beds',
    ];
    const values: any[] = [];

    // Keyword Search (PG name, city, locality, address, room sharing)
    if (q) {
        values.push(`%${q.toLowerCase()}%`);
        conditions.push(`(
            LOWER(p.name) LIKE $${values.length}
            OR LOWER(COALESCE(p.city, '')) LIKE $${values.length}
            OR LOWER(COALESCE(p.locality, '')) LIKE $${values.length}
            OR LOWER(COALESCE(p.address, '')) LIKE $${values.length}
            OR LOWER(COALESCE(r.room_type, '')) LIKE $${values.length}
        )`);
    }

    // Exact City Filter
    if (city && city.toUpperCase() !== 'ALL') {
        values.push(city.toLowerCase());
        conditions.push(`LOWER(TRIM(COALESCE(p.city, ''))) = $${values.length}`);
    }

    // PG Category Filter (BOYS / GIRLS / CO_LIVING)
    if (pgType !== 'ALL') {
        values.push(pgType);
        conditions.push(`UPPER(REPLACE(COALESCE(p.pg_type, ''), '-', '_')) = $${values.length}`);
    }

    // Sharing Type Filter (Single / Double / Triple etc.)
    if (sharingType && sharingType.toUpperCase() !== 'ALL') {
        values.push(`%${sharingType.toLowerCase()}%`);
        conditions.push(`LOWER(COALESCE(r.room_type, '')) LIKE $${values.length}`);
    }

    // Room Rent Range Filters
    if (minBudget !== null) {
        values.push(minBudget);
        conditions.push(`r.rent_amount >= $${values.length}`);
    }

    if (maxBudget !== null) {
        values.push(maxBudget);
        conditions.push(`r.rent_amount <= $${values.length}`);
    }

    // Amenities Filter (All selected amenities must exist in p.amenities)
    for (const amenity of amenities) {
        values.push(amenity.toLowerCase());
        conditions.push(`
            EXISTS (
                SELECT 1
                FROM jsonb_array_elements_text(
                    CASE
                        WHEN jsonb_typeof(to_jsonb(p.amenities)) = 'array'
                        THEN to_jsonb(p.amenities)
                        ELSE '[]'::jsonb
                    END
                ) AS elem
                WHERE LOWER(TRIM(elem)) = $${values.length}
            )
        `);
    }

    const whereClause = conditions.join(' AND ');

    // 3. Dynamic ORDER BY Clause
    let orderByClause = 'total_vacant_beds DESC, starting_rent ASC, p.created_at DESC';
    if (sortBy === 'PRICE_LOW') {
        orderByClause = 'starting_rent ASC, total_vacant_beds DESC';
    } else if (sortBy === 'PRICE_HIGH') {
        orderByClause = 'starting_rent DESC, total_vacant_beds DESC';
    } else if (sortBy === 'NEWEST') {
        orderByClause = 'p.created_at DESC, total_vacant_beds DESC';
    }

    // 4. Total Count Query (for accurate pagination metadata)
    const countQuery = `
        SELECT COUNT(DISTINCT p.id) AS total_items
        FROM pg_properties p
        INNER JOIN users u ON p.admin_id = u.id
        INNER JOIN pg_rooms r
            ON r.property_id = p.id
            AND r.is_available = TRUE
            AND r.occupied_beds < r.total_beds
        WHERE ${whereClause}
    `;

    // 5. Paginated Search Results Query
    const limitParamIdx = values.length + 1;
    const offsetParamIdx = values.length + 2;
    const paginatedValues = [...values, limit, offset];

    const dataQuery = `
        SELECT
            p.id,
            p.name,
            p.pg_type,
            p.city,
            p.locality,
            p.address,
            p.amenities,
            COALESCE(NULLIF(to_jsonb(p)->>'description', ''), '') AS description,
            COALESCE((to_jsonb(p)->>'rating')::numeric, 4.8) AS rating,
            COALESCE((to_jsonb(p)->>'review_count')::int, 12) AS review_count,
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
            ARRAY_REMOVE(ARRAY_AGG(DISTINCT r.room_type), NULL) AS sharing_types,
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
        WHERE ${whereClause}
        GROUP BY p.id, u.id
        HAVING COUNT(r.id) > 0
           AND COALESCE(SUM(r.total_beds - r.occupied_beds), 0) > 0
        ORDER BY ${orderByClause}
        LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}
    `;

    // 6. Active Cities Facet Query (for Search Sidebar Dropdown)
    const facetsQuery = `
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

    const [countRes, dataRes, facetsRes] = await Promise.all([
        pool.query<{ total_items: string }>(countQuery, values),
        pool.query(dataQuery, paginatedValues),
        pool.query<{ city: string }>(facetsQuery),
    ]);

    const totalItems = Number(countRes.rows[0]?.total_items || 0);
    const totalPages = totalItems > 0 ? Math.ceil(totalItems / limit) : 0;

    const results: SearchHostelCardItem[] = dataRes.rows.map((row) => {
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
            rating: Number(row.rating || 4.8),
            reviewCount: Number(row.review_count || 12),
            amenities: parseStringArray(row.amenities),
            images: parsedImages,
            sharingTypes: Array.isArray(row.sharing_types)
                ? row.sharing_types.filter(Boolean)
                : [],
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
        results,
        pagination: {
            currentPage: page,
            totalPages,
            totalItems,
            limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
        },
        facets: {
            cities: facetsRes.rows.map((c) => c.city),
            pgTypes: ['BOYS', 'GIRLS', 'CO_LIVING'],
        },
        appliedFilters: {
            q,
            city,
            pgType,
            sharingType,
            minBudget,
            maxBudget,
            amenities,
            sortBy,
        },
    };
};