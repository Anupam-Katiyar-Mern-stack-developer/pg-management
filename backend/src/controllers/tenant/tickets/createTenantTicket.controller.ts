// src/controllers/tenant/tickets/createTenantTicket.controller.ts
import type { Request, Response } from 'express';
import { createTenantTicketService } from '../../../services/tenant/tickets/createTenantTicket.service.js';
import type { CreateTenantTicketBody } from '../../../types/tenantTickets.types.js';

export const createTenantTicketController = async (
    req: Request<unknown, unknown, CreateTenantTicketBody>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const { category, priority, subject, description } = req.body ?? {};
    if (!subject || !subject.trim() || !description || !description.trim()) {
        return res.status(400).json({ message: 'Subject and description are required.' });
    }

    try {
        const ticket = await createTenantTicketService(req.user.id, {
            category,
            priority,
            subject,
            description,
        });
        return res.status(201).json({
            message: 'Ticket submitted to your PG Admin.',
            ticket,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to raise ticket.' });
    }
};