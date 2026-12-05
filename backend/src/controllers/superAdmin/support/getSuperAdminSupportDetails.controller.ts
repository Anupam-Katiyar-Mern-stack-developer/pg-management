// src/controllers/superAdmin/support/getSuperAdminSupportDetails.controller.ts
import type { Request, Response } from 'express';
import { getSuperAdminSupportDetailsService } from '../../../services/superAdmin/support/getSuperAdminSupportDetails.service.js';

export const getSuperAdminSupportDetailsController = async (
    req: Request<{ ticketId: string }>,
    res: Response
): Promise<Response> => {
    const ticketId = Number(req.params.ticketId);
    if (!ticketId || Number.isNaN(ticketId)) {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
    }

    try {
        const ticket = await getSuperAdminSupportDetailsService(ticketId);
        return res.status(200).json({ ticket });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to load support ticket details.' });
    }
};