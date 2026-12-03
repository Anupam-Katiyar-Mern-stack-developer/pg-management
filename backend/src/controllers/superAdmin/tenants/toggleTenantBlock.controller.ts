// src/controllers/superAdmin/tenants/toggleTenantBlock.controller.ts
import type { Request, Response } from 'express';
import { toggleTenantBlockService } from '../../../services/superAdmin/tenants/toggleTenantBlock.service.js';
import type { ToggleTenantBlockBody } from '../../../types/superAdminTenants.types.js';

export const toggleTenantBlockController = async (
    req: Request<{ tenantId: string }, unknown, ToggleTenantBlockBody>,
    res: Response
): Promise<Response> => {
    const tenantId = Number(req.params.tenantId);
    const { isBlocked } = req.body ?? {};

    if (!tenantId || Number.isNaN(tenantId)) {
        return res.status(400).json({ message: 'Invalid tenant ID.' });
    }

    if (typeof isBlocked !== 'boolean') {
        return res.status(400).json({ message: 'isBlocked must be a boolean value.' });
    }

    try {
        const tenant = await toggleTenantBlockService(tenantId, isBlocked);
        return res.status(200).json({
            message: isBlocked
                ? 'Tenant blocked and active session terminated.'
                : 'Tenant unblocked successfully.',
            tenant,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to update tenant block status.' });
    }
};