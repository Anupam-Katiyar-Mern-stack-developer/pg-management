// src/controllers/superAdmin/support/getAllSuperAdminSupportTickets.controller.ts
import type { Request, Response } from 'express';
import { getAllSuperAdminSupportTicketsService } from '../../../services/superAdmin/support/getAllSuperAdminSupportTickets.service.js';

export const getAllSuperAdminSupportTicketsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    try {
        const tickets = await getAllSuperAdminSupportTicketsService({ status, search });
        return res.status(200).json({ count: tickets.length, tickets });
    } catch (err) {
        console.error('Get Super Admin Support Tickets Error:', err);
        return res.status(500).json({ message: 'Failed to load PG Admin support tickets.' });
    }
};