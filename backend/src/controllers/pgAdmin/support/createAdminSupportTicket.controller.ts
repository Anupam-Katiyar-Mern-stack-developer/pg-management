// src/controllers/pgAdmin/support/createAdminSupportTicket.controller.ts
import type { Request, Response } from 'express';
import { createAdminSupportTicketService } from '../../../services/pgAdmin/support/createAdminSupportTicket.service.js';
import type { CreateAdminSupportBody } from '../../../types/adminSupport.types.js';

export const createAdminSupportTicketController = async (
    req: Request<unknown, unknown, CreateAdminSupportBody>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const { category, priority, subject, description } = req.body ?? {};
    if (!subject || !subject.trim() || !description || !description.trim()) {
        return res.status(400).json({ message: 'Subject and description are required.' });
    }

    try {
        const ticket = await createAdminSupportTicketService(req.user.id, {
            category,
            priority,
            subject,
            description,
        });
        return res.status(201).json({
            message: 'Support ticket sent to Super Admin.',
            ticket,
        });
    } catch (err) {
        console.error('Create Admin Support Ticket Error:', err);
        return res.status(500).json({ message: 'Failed to create support ticket.' });
    }
};