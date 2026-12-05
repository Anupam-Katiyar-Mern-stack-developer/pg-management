// src/controllers/pgAdmin/tickets/getPgAdminTenantTickets.controller.ts
import type { Request, Response } from 'express';
import { getPgAdminTenantTicketsService } from '../../../services/pgAdmin/tickets/getPgAdminTenantTickets.service.js';

export const getPgAdminTenantTicketsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    try {
        const tickets = await getPgAdminTenantTicketsService(req.user.id, { status, search });
        return res.status(200).json({ count: tickets.length, tickets });
    } catch (err) {
        console.error('Get PG Admin Tenant Tickets Error:', err);
        return res.status(500).json({ message: 'Failed to load tenant tickets.' });
    }
};