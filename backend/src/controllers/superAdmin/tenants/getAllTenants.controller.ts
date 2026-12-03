// src/controllers/superAdmin/tenants/getAllTenants.controller.ts
import type { Request, Response } from 'express';
import { getAllTenantsService } from '../../../services/superAdmin/tenants/getAllTenants.service.js';

export const getAllTenantsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

    try {
        const tenants = await getAllTenantsService({ search, status });
        return res.status(200).json({
            count: tenants.length,
            tenants,
        });
    } catch (err) {
        console.error('Super Admin Get All Tenants Error:', err);
        return res.status(500).json({ message: 'Failed to fetch tenants list.' });
    }
};