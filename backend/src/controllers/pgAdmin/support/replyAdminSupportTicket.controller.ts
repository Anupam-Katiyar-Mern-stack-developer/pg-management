// src/controllers/pgAdmin/support/replyAdminSupportTicket.controller.ts
import type { Request, Response } from 'express';
import { replyAdminSupportTicketService } from '../../../services/pgAdmin/support/replyAdminSupportTicket.service.js';

export const replyAdminSupportTicketController = async (
    req: Request<{ ticketId: string }, unknown, { message?: string }>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const ticketId = Number(req.params.ticketId);
    const { message } = req.body ?? {};

    if (!ticketId || Number.isNaN(ticketId)) {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
    }
    if (!message || !message.trim()) {
        return res.status(400).json({ message: 'Reply message cannot be empty.' });
    }

    try {
        const reply = await replyAdminSupportTicketService(req.user.id, ticketId, message);
        return res.status(201).json({ message: 'Reply sent.', reply });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to send reply.' });
    }
};