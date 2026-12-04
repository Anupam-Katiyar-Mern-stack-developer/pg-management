// src/controllers/pgAdmin/properties/getMyPgProperties.controller.ts
import type { Request, Response } from 'express';
import { getMyPgPropertiesService } from '../../../services/pgAdmin/properties/getMyPgProperties.service.js';

export const getMyPgPropertiesController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized.' });

    try {
        const data = await getMyPgPropertiesService(req.user.id);
        return res.status(200).json(data);
    } catch (err) {
        console.error('Get My PG Properties Error:', err);
        return res.status(500).json({ message: 'Failed to fetch your PG properties.' });
    }
};