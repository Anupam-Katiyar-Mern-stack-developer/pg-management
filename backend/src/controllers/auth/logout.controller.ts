// src/controllers/auth/logout.controller.ts
import type { Request, Response } from 'express';
import { logoutService } from '../../services/auth/logout.service.js';
import { clearRefreshCookie } from '../../utils/token.util.js';

export const logoutController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const incomingToken = req.cookies?.stayflow_refresh as string | undefined;
    await logoutService(incomingToken);
    clearRefreshCookie(res);
    return res.status(200).json({ message: 'Logged out successfully.' });
};