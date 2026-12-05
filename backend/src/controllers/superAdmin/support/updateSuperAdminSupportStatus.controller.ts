// src/controllers/superAdmin/support/updateSuperAdminSupportStatus.controller.ts
import type { Request, Response } from 'express';
import { updateSuperAdminSupportStatusService } from '../../../services/superAdmin/support/updateSuperAdminSupportStatus.service.js';
import type { SupportTicketStatus } from '../../../types/adminSupport.types.js';

export const updateSuperAdminSupportStatusController = async (
    req: Request<{ ticketId: string }, unknown, { status?: SupportTicketStatus }>,
    res: Response
): Promise<Response> => {
    const ticketId = Number(req.params.ticketId);
    const status = req.body?.status?.toUpperCase() as SupportTicketStatus | undefined;

    if (!ticketId || Number.isNaN(ticketId)) {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
    }

    const validStatuses: SupportTicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid support ticket status.' });
    }

    try {
        const updated = await updateSuperAdminSupportStatusService(ticketId, status);
        return res.status(200).json({
            message: `Support ticket marked as ${status}.`,
            ticket: updated,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update status.' });
    }
};