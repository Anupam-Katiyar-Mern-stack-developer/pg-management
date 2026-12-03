// src/controllers/superAdmin/getAllPgAdmins.controller.ts
import type { Request, Response } from 'express';
import { getAllPgAdminsService } from '../../services/superAdmin/getAllPgAdmins.service.js';

export const getAllPgAdminsController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

    try {
        const admins = await getAllPgAdminsService(status);
        return res.status(200).json({
            count: admins.length,
            admins,
        });
    } catch (err) {
        console.error('Get All PG Admins Error:', err);
        return res.status(500).json({ message: 'Failed to fetch PG Admins.' });
    }
};