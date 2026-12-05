// src/controllers/superAdmin/properties/getSuperAdminPropertyDetails.controller.ts
import type { Request, Response } from 'express';
import { getSuperAdminPropertyDetailsService } from '../../../services/superAdmin/properties/getSuperAdminPropertyDetails.service.js';

export const getSuperAdminPropertyDetailsController = async (
    req: Request<{ propertyId: string }>,
    res: Response
): Promise<Response> => {
    const propertyId = Number(req.params.propertyId);
    if (!propertyId || Number.isNaN(propertyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID.' });
    }

    try {
        const property = await getSuperAdminPropertyDetailsService(propertyId);
        return res.status(200).json({ property });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to load PG details.' });
    }
};