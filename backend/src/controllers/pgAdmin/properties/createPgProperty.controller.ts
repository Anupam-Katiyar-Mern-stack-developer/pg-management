// src/controllers/pgAdmin/properties/createPgProperty.controller.ts
import type { Request, Response } from 'express';
import { createPgPropertyService } from '../../../services/pgAdmin/properties/createPgProperty.service.js';
import { processAndUploadImages } from '../../../utils/imageUpload.util.js';
import type { PgGenderType } from '../../../types/pgAdminProperty.types.js';

const parseAmenities = (raw: unknown): string[] => {
    if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
        } catch {
            return raw.split(',').map((s) => s.trim()).filter(Boolean);
        }
    }
    return [];
};

export const createPgPropertyController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const { name, pgType, city, locality, address, description, amenities } = req.body as Record<
        string,
        unknown
    >;

    if (!name || typeof name !== 'string' || !city || typeof city !== 'string' || !address || typeof address !== 'string') {
        return res
            .status(400)
            .json({ message: 'PG name, city, and full address are required.' });
    }

    const validTypes: PgGenderType[] = ['BOYS', 'GIRLS', 'CO_ED'];
    const normalizedType =
        typeof pgType === 'string' && validTypes.includes(pgType.toUpperCase() as PgGenderType)
            ? (pgType.toUpperCase() as PgGenderType)
            : 'CO_ED';

    try {
        const files = (req.files as Express.Multer.File[]) || [];
        const webpImageUrls = await processAndUploadImages(files, 'pgs');

        const property = await createPgPropertyService(req.user.id, {
            name,
            pgType: normalizedType,
            city,
            locality: typeof locality === 'string' ? locality : undefined,
            address,
            description: typeof description === 'string' ? description : undefined,
            amenities: parseAmenities(amenities),
            images: webpImageUrls,
        });

        return res.status(201).json({
            message: 'PG Property created successfully with WebP optimized images.',
            property,
        });
    } catch (err: unknown) {
        console.log(err)
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to create PG property.' });
    }
};