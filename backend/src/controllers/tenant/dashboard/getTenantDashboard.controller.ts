// src/controllers/tenant/dashboard/getTenantDashboard.controller.ts
import type { Request, Response } from 'express';
import { getTenantDashboardService } from '../../../services/tenant/dashboard/getTenantDashboard.service.js';

export const getTenantDashboardController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;

        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        const dashboard = await getTenantDashboardService(tenantUserId);

        res.status(200).json({
            success: true,
            dashboard,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Tenant Dashboard Controller Error:', error);
        }

        res.status(statusCode).json({
            success: false,
            message:
                error?.message ||
                'Internal server error while loading tenant dashboard.',
        });
    }
};