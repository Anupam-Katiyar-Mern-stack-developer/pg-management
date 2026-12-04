// src/controllers/pgAdmin/properties/updatePgProperty.controller.ts
import type { Request, Response } from 'express';
import { updatePgPropertyService } from '../../../services/pgAdmin/properties/updatePgProperty.service.js';
import { processAndUploadImages } from '../../../utils/imageUpload.util.js';
import type { PgGenderType } from '../../../types/pgAdminProperty.types.js';

const parseStringArray = (raw: unknown): string[] | undefined => {
    if (raw === undefined) return undefined;
    if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
    if (typeof raw === 'string') {
        if (!raw.trim()) return [];
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
        } catch {
            return raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
    }
    return undefined;
};

export const updatePgPropertyController = async (
    req: Request<{ propertyId: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const propertyId = Number(req.params.propertyId);
    if (!propertyId || Number.isNaN(propertyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID.' });
    }

    const {
        name,
        pgType,
        city,
        locality,
        address,
        description,
        amenities,
        retainedImages,
        isActive,
    } = req.body as Record<string, unknown>;

    const validTypes: PgGenderType[] = ['BOYS', 'GIRLS', 'CO_ED'];
    const normalizedType =
        typeof pgType === 'string' &&
        validTypes.includes(pgType.toUpperCase() as PgGenderType)
            ? (pgType.toUpperCase() as PgGenderType)
            : undefined;

    const parsedIsActive =
        typeof isActive === 'boolean'
            ? isActive
            : isActive === 'true'
              ? true
              : isActive === 'false'
                ? false
                : undefined;

    try {
        const files = (req.files as Express.Multer.File[]) || [];
        const newWebpUrls = await processAndUploadImages(files, 'pgs');

        const property = await updatePgPropertyService(req.user.id, propertyId, {
            name: typeof name === 'string' ? name : undefined,
            pgType: normalizedType,
            city: typeof city === 'string' ? city : undefined,
            locality: typeof locality === 'string' ? locality : undefined,
            address: typeof address === 'string' ? address : undefined,
            description: typeof description === 'string' ? description : undefined,
            amenities: parseStringArray(amenities),
            retainedImages: parseStringArray(retainedImages),
            newImages: newWebpUrls,
            isActive: parsedIsActive,
        });

        return res.status(200).json({
            message: 'PG property updated successfully.',
            property,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update PG property.' });
    }
};