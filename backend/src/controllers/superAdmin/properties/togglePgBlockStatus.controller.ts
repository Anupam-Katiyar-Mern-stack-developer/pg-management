// src/controllers/superAdmin/properties/togglePgBlockStatus.controller.ts
import type { Request, Response } from 'express';
import { togglePgBlockStatusService } from '../../../services/superAdmin/properties/togglePgBlockStatus.service.js';
import type { TogglePgBlockBody } from '../../../types/superAdminProperties.types.js';

export const togglePgBlockStatusController = async (
    req: Request<{ propertyId: string }, unknown, TogglePgBlockBody>,
    res: Response
): Promise<Response> => {
    const propertyId = Number(req.params.propertyId);
    const { isBlocked, reason } = req.body ?? {};

    if (!propertyId || Number.isNaN(propertyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID.' });
    }

    if (typeof isBlocked !== 'boolean') {
        return res.status(400).json({ message: 'isBlocked must be a boolean value.' });
    }

    try {
        const property = await togglePgBlockStatusService(propertyId, isBlocked, reason);
        return res.status(200).json({
            message: isBlocked
                ? 'PG property has been blocked and hidden from the public website.'
                : 'PG property unblocked and restored.',
            property,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update PG block status.' });
    }
};