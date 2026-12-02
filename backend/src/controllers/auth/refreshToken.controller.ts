// src/controllers/auth/refreshToken.controller.ts
import type { Request, Response } from 'express';
import { refreshTokenService } from '../../services/auth/refreshToken.service.js';
import { clearRefreshCookie, setRefreshCookie } from '../../utils/token.util.js';

export const refreshTokenController = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const incomingToken = req.cookies?.stayflow_refresh as string | undefined;

    if (!incomingToken) {
        return res.status(401).json({ message: 'No session cookie found.' });
    }

    try {
        const { accessToken, refreshToken, user } = await refreshTokenService(incomingToken);
        setRefreshCookie(res, refreshToken);
        return res.status(200).json({ accessToken, user });
    } catch (err: unknown) {
        clearRefreshCookie(res);
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 401)
            .json({ message: error.message || 'Session expired.' });
    }
};