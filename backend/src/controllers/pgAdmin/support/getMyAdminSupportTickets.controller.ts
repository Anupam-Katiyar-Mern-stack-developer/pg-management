// src/controllers/pgAdmin/support/getMyAdminSupportTickets.controller.ts
import type { Request, Response } from 'express';
import { getMyAdminSupportTicketsService } from '../../../services/pgAdmin/support/getMyAdminSupportTickets.service.js';

export const getMyAdminSupportTicketsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    try {
        const tickets = await getMyAdminSupportTicketsService(req.user.id);
        return res.status(200).json({ count: tickets.length, tickets });
    } catch (err) {
        console.error('Get My Admin Support Tickets Error:', err);
        return res.status(500).json({ message: 'Failed to load support tickets.' });
    }
};