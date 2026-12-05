// src/controllers/pgAdmin/tickets/updatePgAdminTicketStatus.controller.ts
import type { Request, Response } from 'express';
import { updatePgAdminTicketStatusService } from '../../../services/pgAdmin/tickets/updatePgAdminTicketStatus.service.js';
import type { TicketStatus } from '../../../types/tenantTickets.types.js';

export const updatePgAdminTicketStatusController = async (
    req: Request<{ ticketId: string }, unknown, { status?: TicketStatus }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const ticketId = Number(req.params.ticketId);
    const status = req.body?.status?.toUpperCase() as TicketStatus | undefined;

    if (!ticketId || Number.isNaN(ticketId)) {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
    }

    const validStatuses: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid ticket status.' });
    }

    try {
        const updated = await updatePgAdminTicketStatusService(req.user.id, ticketId, status);
        return res.status(200).json({
            message: `Tenant ticket marked as ${status}.`,
            ticket: updated,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update ticket status.' });
    }
};