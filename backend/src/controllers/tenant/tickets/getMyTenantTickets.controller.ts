// src/controllers/tenant/tickets/getMyTenantTickets.controller.ts
import type { Request, Response } from 'express';
import { getMyTenantTicketsService } from '../../../services/tenant/tickets/getMyTenantTickets.service.js';

export const getMyTenantTicketsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    try {
        const tickets = await getMyTenantTicketsService(req.user.id);
        return res.status(200).json({ count: tickets.length, tickets });
    } catch (err) {
        console.error('Get My Tenant Tickets Error:', err);
        return res.status(500).json({ message: 'Failed to load your tickets.' });
    }
};