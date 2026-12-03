// src/controllers/superAdmin/updatePgAdminPermissions.controller.ts
import type { Request, Response } from 'express';
import { updatePgAdminPermissionsService } from '../../services/superAdmin/updatePgAdminPermissions.service.js';
import type { UpdateAdminPermissionsBody } from '../../types/superAdmin.types.js';

export const updatePgAdminPermissionsController = async (
    req: Request<{ adminId: string }, unknown, UpdateAdminPermissionsBody>,
    res: Response
): Promise<Response> => {
    const adminId = Number(req.params.adminId);
    if (!adminId || Number.isNaN(adminId)) {
        return res.status(400).json({ message: 'Invalid PG Admin ID.' });
    }

    const {
        allowed_pg_count,
        can_use_invoicing,
        can_use_ticketing,
        can_use_online_payment,
    } = req.body ?? {};

    if (
        allowed_pg_count !== undefined &&
        (!Number.isInteger(allowed_pg_count) || allowed_pg_count < 1 || allowed_pg_count > 100)
    ) {
        return res
            .status(400)
            .json({ message: 'allowed_pg_count must be an integer between 1 and 100.' });
    }

    const booleanFields = [can_use_invoicing, can_use_ticketing, can_use_online_payment];
    if (booleanFields.some((val) => val !== undefined && typeof val !== 'boolean')) {
        return res.status(400).json({ message: 'Feature permissions must be boolean values.' });
    }

    try {
        const permissions = await updatePgAdminPermissionsService(adminId, {
            allowed_pg_count,
            can_use_invoicing,
            can_use_ticketing,
            can_use_online_payment,
        });

        return res.status(200).json({
            message: 'PG Admin permissions updated successfully.',
            adminId: String(adminId),
            permissions,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Server error updating permissions.' });
    }
};