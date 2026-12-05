// src/controllers/superAdmin/settings/getSiteSettings.controller.ts
import type { Request, Response } from 'express';
import { getSiteSettingsService } from '../../../services/superAdmin/settings/getSiteSettings.service.js';

export const getSiteSettingsController = async (
    _req: Request,
    res: Response
): Promise<Response> => {
    try {
        const settings = await getSiteSettingsService();
        return res.status(200).json({ settings });
    } catch (err) {
        console.error('Get Site Settings Error:', err);
        return res.status(500).json({ message: 'Failed to load site settings.' });
    }
};