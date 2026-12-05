// src/controllers/pgAdmin/tickets/getPgAdminTicketDetails.controller.ts
import type { Request, Response } from 'express';
import { getPgAdminTicketDetailsService } from '../../../services/pgAdmin/tickets/getPgAdminTicketDetails.service.js';

export const getPgAdminTicketDetailsController = async (
    req: Request<{ ticketId: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const ticketId = Number(req.params.ticketId);
    if (!ticketId || Number.isNaN(ticketId)) {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
    }

    try {
        const ticket = await getPgAdminTicketDetailsService(req.user.id, ticketId);
        return res.status(200).json({ ticket });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to load ticket details.' });
    }
};