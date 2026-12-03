// src/controllers/auth/registerAdmin.controller.ts
import type { Request, Response } from 'express';
import { registerAdminService } from '../../services/auth/registerAdmin.service.js';
import type { RegisterAdminBody } from '../../types/auth.types.js';

export const registerAdminController = async (
    req: Request<unknown, unknown, RegisterAdminBody>,
    res: Response
): Promise<Response> => {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
        return res
            .status(400)
            .json({ message: 'Name, email, phone, and password are required.' });
    }

    if (password.length < 6) {
        return res
            .status(400)
            .json({ message: 'Password must be at least 6 characters.' });
    }

    try {
        const data = await registerAdminService({ name, email, phone, password });
        return res.status(201).json({
            message:
                'Registration request submitted! You will receive an email once Super Admin approves your account.',
            ...data,
        });
    } catch (err: unknown) {
        const error = err as { statusCode?: number; message?: string };
        return res
            .status(error.statusCode || 500)
            .json({ message: error.message || 'Server error during registration.' });
    }
};