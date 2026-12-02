// src/services/auth/refreshToken.service.ts
import jwt from 'jsonwebtoken';
import pool from '../../config/db.js';
import {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    type TokenPayload,
} from '../../utils/token.util.js';
import type { AdminPermissions, DbUserRow } from '../../types/auth.types.js';

export const refreshTokenService = async (incomingRefreshToken: string) => {
    let decoded: TokenPayload;
    try {
        decoded = jwt.verify(
            incomingRefreshToken,
            process.env.JWT_REFRESH_SECRET as string
        ) as TokenPayload;
    } catch {
        throw { statusCode: 401, message: 'Invalid or expired refresh token.' };
    }

    const tokenHash = hashToken(incomingRefreshToken);

    // Check karo ki session DB mein exist karta hai aur expire nahi hua
    const sessionRes = await pool.query<{ id: number }>(
        `SELECT id FROM user_sessions
         WHERE user_id = $1 AND refresh_token_hash = $2 AND expires_at > NOW()`,
        [decoded.id, tokenHash]
    );

    if (sessionRes.rows.length === 0) {
        throw { statusCode: 401, message: 'Session revoked or expired. Please log in again.' };
    }

    const userRes = await pool.query<DbUserRow>(
        `SELECT id, login_id, name, email, phone, role, is_active, is_blocked
         FROM users WHERE id = $1`,
        [decoded.id]
    );

    const user = userRes.rows[0];
    if (!user || user.is_blocked || !user.is_active) {
        await pool.query('DELETE FROM user_sessions WHERE user_id = $1', [decoded.id]);
        throw { statusCode: 403, message: 'Account access disabled.' };
    }

    let permissions: AdminPermissions | undefined;
    if (user.role === 'ADMIN') {
        const permRes = await pool.query<AdminPermissions>(
            `SELECT allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment
             FROM admin_permissions WHERE admin_id = $1`,
            [user.id]
        );
        permissions = permRes.rows[0];
    }

    // Refresh Token Rotation: Purana token replace karke naya issue karo
    const payload: TokenPayload = { id: user.id, role: user.role, email: user.email };
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);
    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await pool.query(
        `UPDATE user_sessions
         SET refresh_token_hash = $1, expires_at = $2
         WHERE id = $3`,
        [hashToken(newRefreshToken), newExpiresAt, sessionRes.rows[0].id]
    );

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        user: {
            id: String(user.id),
            loginId: user.login_id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            ...(permissions && { permissions }),
        },
    };
};