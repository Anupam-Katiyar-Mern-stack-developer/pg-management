// src/controllers/superAdmin/approvePgAdmin.controller.ts
import type { Request, Response } from 'express';
import { approvePgAdminService } from '../../services/superAdmin/approvepgAdmin.service.js';

export const approvePgAdminController = async (
    req: Request<{ adminId: string }>,
    res: Response
): Promise<Response> => {
    const adminId = Number(req.params.adminId);
    if (!adminId || Number.isNaN(adminId)) {
        return res.status(400).json({ message: 'Invalid PG Admin ID.' });
    }

    try {
        const data = await approvePgAdminService(adminId);
        return res.status(200).json({
            message: data.emailSent
                ? 'PG Admin approved and confirmation email sent.'
                : 'PG Admin approved (email delivery failed — check SMTP settings).',
            ...data,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Server error while approving PG Admin.' });
    }
};