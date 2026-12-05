// src/controllers/superAdmin/properties/updatePgPenaltyStatus.controller.ts
import type { Request, Response } from 'express';
import { updatePgPenaltyStatusService } from '../../../services/superAdmin/properties/updatePgPenaltyStatus.service.js';
import type {
    PenaltyStatus,
    UpdatePgPenaltyStatusBody,
} from '../../../types/superAdminProperties.types.js';

export const updatePgPenaltyStatusController = async (
    req: Request<{ propertyId: string; penaltyId: string }, unknown, UpdatePgPenaltyStatusBody>,
    res: Response
): Promise<Response> => {
    const propertyId = Number(req.params.propertyId);
    const penaltyId = Number(req.params.penaltyId);
    const status = req.body?.status?.toUpperCase() as PenaltyStatus | undefined;

    if (!propertyId || Number.isNaN(propertyId) || !penaltyId || Number.isNaN(penaltyId)) {
        return res.status(400).json({ message: 'Invalid PG property ID or Penalty ID.' });
    }

    const allowedStatuses: PenaltyStatus[] = ['UNPAID', 'PAID', 'WAIVED'];
    if (!status || !allowedStatuses.includes(status)) {
        return res
            .status(400)
            .json({ message: "Status must be 'UNPAID', 'PAID', or 'WAIVED'." });
    }

    try {
        const penalty = await updatePgPenaltyStatusService(propertyId, penaltyId, status);
        return res.status(200).json({
            message: `Penalty marked as ${status}.`,
            penalty,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update penalty status.' });
    }
};