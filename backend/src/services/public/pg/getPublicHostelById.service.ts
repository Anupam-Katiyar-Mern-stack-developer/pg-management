// src/services/public/pg/getPublicHostelById.service.ts
import pool from '../../../config/db.js';
import type {
    PublicPGDetail,
    PublicPGRoomItem,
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

const formatPgGenderLabel = (rawType: string | null): string => {
    const val = (rawType || '').toUpperCase();
    if (val === 'BOYS') return 'Boys PG';
    if (val === 'GIRLS') return 'Girls PG';
    if (val === 'CO_LIVING' || val === 'COLIVING') return 'Co-living';
    return rawType || 'Co-living';
};

export const getPublicHostelByIdService = async (
    hostelId: number
): Promise<PublicPGDetail> => {
    const [hostelRes, roomsRes] = await Promise.all([
        pool.query(
            `SELECT
                p.id,
                p.name,
                p.pg_type,
                p.city,
                p.locality,
                p.address,
                p.amenities,
                COALESCE(
                    NULLIF(to_jsonb(p)->>'description', ''),
                    'Well-maintained verified PG accommodation with clean rooms, essential utilities, and direct PG Admin support.'
                ) AS description,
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
                COALESCE(
                    to_jsonb(p)->'house_rules',
                    '[]'::jsonb
                ) AS house_rules_json,
                u.name AS admin_name,
                u.phone AS admin_phone
             FROM pg_properties p
             INNER JOIN users u ON p.admin_id = u.id
             WHERE p.id = $1
               AND p.is_active = TRUE
               AND u.is_blocked = FALSE
               AND COALESCE(u.approval_status, 'APPROVED') = 'APPROVED'
             LIMIT 1`,
            [hostelId]
        ),

        // Sirf khali (vacant) rooms hi fetch honge
        pool.query(
            `SELECT
                r.id,
                r.room_number,
                r.floor_number,
                r.room_type,
                r.rent_amount,
                COALESCE((to_jsonb(r)->>'deposit_amount')::numeric, r.rent_amount) AS deposit_amount,
                r.total_beds,
                r.occupied_beds,
                COALESCE(
                    to_jsonb(r)->'images',
                    to_jsonb(r)->'image_urls',
                    '[]'::jsonb
                ) AS images_json
             FROM pg_rooms r
             WHERE r.property_id = $1
               AND r.is_available = TRUE
               AND r.occupied_beds < r.total_beds
             ORDER BY r.rent_amount ASC, r.room_number ASC`,
            [hostelId]
        ),
    ]);

    if (hostelRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'PG not found or currently inactive.',
        };
    }

    const row = hostelRes.rows[0];

    // Collect PG images + fallback room images if PG cover images are empty
    const pgImages = parseStringArray(row.images_json);
    if (pgImages.length === 0 && row.cover_image) {
        pgImages.push(String(row.cover_image));
    }

    const rooms: PublicPGRoomItem[] = roomsRes.rows.map((r) => {
        const totalBeds = Number(r.total_beds || 0);
        const occupiedBeds = Number(r.occupied_beds || 0);
        const roomImgs = parseStringArray(r.images_json);

        for (const img of roomImgs) {
            if (!pgImages.includes(img)) {
                pgImages.push(img);
            }
        }

        return {
            id: String(r.id),
            roomNumber: r.room_number,
            floorNumber: Number(r.floor_number || 0),
            sharingType: r.room_type || 'Standard',
            monthlyRent: Number(r.rent_amount || 0),
            depositAmount: Number(r.deposit_amount || r.rent_amount || 0),
            totalBeds,
            occupiedBeds,
            vacantBeds: Math.max(0, totalBeds - occupiedBeds),
            images: roomImgs,
        };
    });

    const parsedRules = parseStringArray(row.house_rules_json);
    const houseRules =
        parsedRules.length > 0
            ? parsedRules
            : [
                  'Valid Government ID proof (Aadhaar / Passport) is mandatory during check-in.',
                  'Monthly rent & electricity bill must be cleared before the due date.',
                  'Smoking, alcohol, and illegal substances are strictly prohibited inside premises.',
                  'Maintain cleanliness and respect quiet hours after 10:30 PM.',
              ];

    const fullAddress = [row.address, row.locality, row.city]
        .filter(Boolean)
        .join(', ');

    return {
        id: String(row.id),
        name: row.name,
        gender: formatPgGenderLabel(row.pg_type),
        city: row.city || '',
        locality: row.locality || '',
        address: fullAddress || 'Address available upon visit request',
        description: row.description,
        rating: Number(row.rating || 4.8),
        reviewCount: Number(row.review_count || 12),
        images: pgImages,
        facilities: parseStringArray(row.amenities),
        houseRules,
        adminName: row.admin_name || 'PG Admin',
        adminPhone: row.admin_phone || '',
        rooms,
    };
};