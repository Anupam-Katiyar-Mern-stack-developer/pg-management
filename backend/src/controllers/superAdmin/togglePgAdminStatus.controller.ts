// src/controllers/superAdmin/togglePgAdminStatus.controller.ts
import type { Request, Response } from 'express';
import { togglePgAdminStatusService } from '../../services/superAdmin/togglePgAdminStatus.service.js';
import type { AdminStatusAction, ToggleAdminStatusBody } from '../../types/superAdmin.types.js';

export const togglePgAdminStatusController = async (
    req: Request<{ adminId: string }, unknown, ToggleAdminStatusBody>,
    res: Response
): Promise<Response> => {
    const adminId = Number(req.params.adminId);
    const action = req.body?.action?.toUpperCase() as AdminStatusAction | undefined;

    if (!adminId || Number.isNaN(adminId)) {
        return res.status(400).json({ message: 'Invalid PG Admin ID.' });
    }

    if (action !== 'SUSPEND' && action !== 'ACTIVATE') {
        return res
            .status(400)
            .json({ message: "Action must be either 'SUSPEND' or 'ACTIVATE'." });
    }

    try {
        const data = await togglePgAdminStatusService(adminId, action);
        return res.status(200).json({
            message:
                action === 'SUSPEND'
                    ? 'PG Admin suspended and all their properties hidden from public site.'
                    : 'PG Admin reactivated and properties restored.',
            ...data,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Server error updating PG Admin status.' });
    }
};