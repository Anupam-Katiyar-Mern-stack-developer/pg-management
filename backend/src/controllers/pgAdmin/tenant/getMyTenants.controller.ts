// src/controllers/pgAdmin/tenant/getMyTenants.controller.ts
import type { Request, Response } from 'express';
import { getMyTenantsService } from '../../../services/pgAdmin/tenant/getMyTenants.service.js';

export const getMyTenantsController = async (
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

        const tenants = await getMyTenantsService(adminId);

        res.status(200).json({
            success: true,
            tenants,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get My Tenants Controller Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Internal server error while fetching tenants.',
        });
    }
};