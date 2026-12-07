// src/controllers/pgAdmin/tenant/getTenantDetails.controller.ts
import type { Request, Response } from 'express';
import { getTenantDetailsService } from '../../../services/pgAdmin/tenant/getTenantDetails.service.js';

export const getTenantDetailsController = async (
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

        const tenant = await getTenantDetailsService(adminId, tenantId);

        res.status(200).json({
            success: true,
            tenant,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Tenant Details Controller Error:', error);
        }

        res.status(statusCode).json({
            success: false,
            message:
                error?.message || 'Internal server error while fetching tenant details.',
        });
    }
};