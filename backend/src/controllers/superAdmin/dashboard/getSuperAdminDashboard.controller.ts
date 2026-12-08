// src/controllers/superAdmin/dashboard/getSuperAdminDashboard.controller.ts
import type { Request, Response } from 'express';
import { getSuperAdminDashboardService } from '../../../services/superAdmin/dashboard/getSuperAdminDashboard.service.js';

export const getSuperAdminDashboardController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const superAdminId = req.user?.id;

        if (!superAdminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Super Admin authentication required.',
            });
            return;
        }

        const dashboard = await getSuperAdminDashboardService();

        res.status(200).json({
            success: true,
            dashboard,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Super Admin Dashboard Controller Error:', error);
        }

        res.status(statusCode).json({
            success: false,
            message:
                error?.message ||
                'Internal server error while loading Super Admin dashboard.',
        });
    }
};