// src/controllers/superAdmin/properties/getAllSuperAdminProperties.controller.ts
import type { Request, Response } from 'express';
import { getAllSuperAdminPropertiesService } from '../../../services/superAdmin/properties/getAllSuperAdminProperties.service.js';

export const getAllSuperAdminPropertiesController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

    try {
        const properties = await getAllSuperAdminPropertiesService({ search, status });
        return res.status(200).json({
            count: properties.length,
            properties,
        });
    } catch (err) {
        console.error('Super Admin Get All Properties Error:', err);
        return res.status(500).json({ message: 'Failed to fetch PG properties.' });
    }
};