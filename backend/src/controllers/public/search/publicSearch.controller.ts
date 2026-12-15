// src/controllers/public/search/publicSearch.controller.ts
import type { Request, Response } from 'express';
import { searchPublicHostelsService } from '../../../services/public/search/searchPublicHostels.service.js';
import type { SearchSortOption } from '../../../types/publicSearch.types.js';

export const searchPublicHostelsController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        // Support both ?q=... and ?search=...
        const q = (req.query.q as string) || (req.query.search as string) || '';
        const city = req.query.city as string | undefined;
        const pgType = req.query.pgType as string | undefined;
        const sharingType = req.query.sharingType as string | undefined;

        const minBudget = req.query.minBudget
            ? Number(req.query.minBudget)
            : undefined;
        const maxBudget = req.query.maxBudget
            ? Number(req.query.maxBudget)
            : undefined;

        // Support comma-separated ?amenities=WiFi,AC or array ?amenities[]=WiFi
        let amenities: string[] = [];
        if (Array.isArray(req.query.amenities)) {
            amenities = req.query.amenities.map((a) => String(a));
        } else if (typeof req.query.amenities === 'string') {
            amenities = req.query.amenities
                .split(',')
                .map((a) => a.trim())
                .filter(Boolean);
        }

        const sortBy = req.query.sortBy as SearchSortOption | undefined;
        const page = req.query.page ? Number(req.query.page) : 1;
        const limit = req.query.limit ? Number(req.query.limit) : 9;

        const data = await searchPublicHostelsService({
            q,
            city,
            pgType,
            sharingType,
            minBudget,
            maxBudget,
            amenities,
            sortBy,
            page,
            limit,
        });

        res.status(200).json({
            success: true,
            ...data,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Search Public Hostels Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to search hostels.',
        });
    }
};