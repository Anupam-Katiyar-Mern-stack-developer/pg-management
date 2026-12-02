import crypto from "crypto";
import jwt from "jsonwebtoken";
import type { Response } from "express";
import type { UserRole } from "../types/auth.types";

export interface TokenPayload {
    id: number;
    role: UserRole;
    email: string;
}

export const generateAccessToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, process.env.JWT_SECRET as string, {
        expiresIn: '15m',
    });
};

export const generateRefreshToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET as string, {
        expiresIn: '7d',
    });
};

export const hashToken = (token: string): string => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

export const setRefreshCookie = (
    res: Response,
    refreshToken: string
): void => {
    res.cookie('stayflow_refresh', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
};

export const clearRefreshCookie = (res: Response): void => {
    res.clearCookie('stayflow_refresh', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth',
    });
};
