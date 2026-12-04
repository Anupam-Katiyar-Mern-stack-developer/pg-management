// src/controllers/pgAdmin/properties/deletePgProperty.controller.ts
import type { Request, Response } from 'express';
import { deletePgPropertyService } from '../../../services/pgAdmin/properties/deletePgProperty.service.js';

export const deletePgPropertyController = async (
    req: Request<{ propertyId: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const propertyId = Number(req.params.propertyId);
    if (!propertyId || Number.isNaN(propertyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID.' });
    }

    try {
        await deletePgPropertyService(req.user.id, propertyId);
        return res.status(200).json({
            message: 'PG property, its rooms, and all associated images deleted successfully.',
            propertyId: String(propertyId),
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to delete PG property.' });
    }
};