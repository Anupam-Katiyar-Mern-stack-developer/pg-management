// src/controllers/superAdmin/rejectPgAdmin.controller.ts
import type { Request, Response } from 'express';
import { rejectPgAdminService } from '../../services/superAdmin/rejectPgAdmin.service.js';
import type { RejectAdminBody } from '../../types/superAdmin.types.js';

export const rejectPgAdminController = async (
    req: Request<{ adminId: string }, unknown, RejectAdminBody>,
    res: Response
): Promise<Response> => {
    const adminId = Number(req.params.adminId);
    if (!adminId || Number.isNaN(adminId)) {
        return res.status(400).json({ message: 'Invalid PG Admin ID.' });
    }

    try {
        const data = await rejectPgAdminService(adminId, req.body?.reason?.trim());
        return res.status(200).json({
            message: 'PG Admin registration request rejected.',
            ...data,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Server error while rejecting PG Admin.' });
    }
};