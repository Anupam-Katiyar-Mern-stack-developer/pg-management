// src/controllers/pgAdmin/tenant/deleteTenant.controller.ts
import type { Request, Response } from 'express';
import { deleteTenantService } from '../../../services/pgAdmin/tenant/deleteTenant.service.js';

export const deleteTenantController = async (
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

        const result = await deleteTenantService(adminId, tenantId);

        res.status(200).json({
            success: true,
            message: 'Tenant deleted successfully.',
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Delete Tenant Controller Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Internal server error while deleting tenant.',
        });
    }
};