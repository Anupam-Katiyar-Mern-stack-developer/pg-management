// src/controllers/pgAdmin/tenant/toggleBlockTenant.controller.ts
import type { Request, Response } from 'express';
import { toggleBlockTenantService } from '../../../services/pgAdmin/tenant/toggleBlockTenant.service.js';

export const toggleBlockTenantController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Please log in first.',
            });
            return;
        }

        const tenantId = Number(req.params.tenantId);
        if (!tenantId || Number.isNaN(tenantId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid tenant ID.',
            });
            return;
        }

        const explicitBlock =
            typeof req.body?.isBlocked === 'boolean' ? req.body.isBlocked : undefined;

        const result = await toggleBlockTenantService(adminId, tenantId, explicitBlock);

        res.status(200).json({
            success: true,
            message: result.isBlocked
                ? 'Tenant has been blocked successfully.'
                : 'Tenant has been unblocked successfully.',
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Toggle Block Tenant Controller Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Internal server error while updating tenant status.',
        });
    }
};