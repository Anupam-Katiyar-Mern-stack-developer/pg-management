// src/controllers/pgAdmin/dashboard/getPgAdminDashboard.controller.ts
import type { Request, Response } from 'express';
import { getPgAdminDashboardService } from '../../../services/pgAdmin/dashboard/getPgAdminDashboard.service.js';

export const getPgAdminDashboardController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;

        if (!adminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: PG Admin authentication required.',
            });
            return;
        }

        const dashboard = await getPgAdminDashboardService(adminId);

        res.status(200).json({
            success: true,
            dashboard,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get PG Admin Dashboard Controller Error:', error);
        }

        res.status(statusCode).json({
            success: false,
            message:
                error?.message ||
                'Internal server error while loading PG Admin dashboard.',
        });
    }
};