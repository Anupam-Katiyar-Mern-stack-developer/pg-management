// src/controllers/superAdmin/tenants/getTenantFullDetails.controller.ts
import type { Request, Response } from 'express';
import { getTenantFullDetailsService } from '../../../services/superAdmin/tenants/getTenantFullDetails.service.js';

export const getTenantFullDetailsController = async (
    req: Request<{ tenantId: string }>,
    res: Response
): Promise<Response> => {
    const tenantId = Number(req.params.tenantId);
    if (!tenantId || Number.isNaN(tenantId)) {
        return res.status(400).json({ message: 'Invalid tenant ID.' });
    }

    try {
        const tenant = await getTenantFullDetailsService(tenantId);
        return res.status(200).json({ tenant });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Failed to fetch tenant details.' });
    }
};