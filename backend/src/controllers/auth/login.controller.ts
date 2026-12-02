// src/controllers/auth/login.controller.ts
import type { Request, Response } from 'express';
import { loginService } from '../../services/auth/login.service.js';
import { setRefreshCookie } from '../../utils/token.util.js';
import type { LoginBody } from '../../types/auth.types.js';

export const loginController = async (
    req: Request<unknown, unknown, LoginBody>,
    res: Response
): Promise<Response> => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const { accessToken, refreshToken, user } = await loginService(
            { email, password },
            req.headers['user-agent']
        );

        setRefreshCookie(res, refreshToken);
        return res.status(200).json({ message: 'Login successful.', accessToken, user });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Server error during login.' });
    }
};