// src/controllers/superAdmin/properties/imposePgPenalty.controller.ts
import type { Request, Response } from 'express';
import { imposePgPenaltyService } from '../../../services/superAdmin/properties/imposePgPenalty.service.js';
import type { ImposePgPenaltyBody } from '../../../types/superAdminProperties.types.js';

export const imposePgPenaltyController = async (
    req: Request<{ propertyId: string }, unknown, ImposePgPenaltyBody>,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    const propertyId = Number(req.params.propertyId);
    if (!propertyId || Number.isNaN(propertyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID.' });
    }

    const amount = Number(req.body?.amount);
    const reason = req.body?.reason;
    const dueDate = req.body?.dueDate;

    if (Number.isNaN(amount) || amount <= 0) {
        return res.status(400).json({ message: 'Penalty amount must be greater than ₹0.' });
    }

    if (!reason || typeof reason !== 'string' || !reason.trim()) {
        return res.status(400).json({ message: 'Penalty reason is required.' });
    }

    try {
        const penalty = await imposePgPenaltyService(req.user.id, propertyId, {
            amount,
            reason,
            dueDate: typeof dueDate === 'string' && dueDate.trim() ? dueDate.trim() : undefined,
        });

        return res.status(201).json({
            message: `Penalty of ₹${amount} imposed on this PG property.`,
            penalty,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to impose penalty.' });
    }
};