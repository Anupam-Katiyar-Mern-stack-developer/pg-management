// src/controllers/superAdmin/support/replySuperAdminSupportTicket.controller.ts
import type { Request, Response } from 'express';
import { replySuperAdminSupportTicketService } from '../../../services/superAdmin/support/replySuperAdminSupportTicket.service.js';
import type { SupportTicketStatus } from '../../../types/adminSupport.types.js';

export const replySuperAdminSupportTicketController = async (
    req: Request<{ ticketId: string }, unknown, { message?: string; status?: SupportTicketStatus }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const ticketId = Number(req.params.ticketId);
    const { message, status } = req.body ?? {};

    if (!ticketId || Number.isNaN(ticketId)) {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
    }
    if (!message || !message.trim()) {
        return res.status(400).json({ message: 'Reply message is required.' });
    }

    try {
        const reply = await replySuperAdminSupportTicketService(
            req.user.id,
            ticketId,
            message,
            status
        );
        return res.status(201).json({ message: 'Response sent to PG Admin.', reply });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to reply to support ticket.' });
    }
};