// src/services/auth/login.service.ts
import bcrypt from 'bcryptjs';
import  pool  from '../../config/db.js';
import {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
} from '../../utils/token.util.js';
import type { AdminPermissions, DbUserRow, LoginBody } from '../../types/auth.types.js';

export const loginService = async (payload: LoginBody, userAgent?: string) => {
    const normalizedEmail = payload.email.toLowerCase().trim();

    const userRes = await pool.query<DbUserRow>(
        `SELECT id, login_id, name, email, phone, password_hash, role, is_active, is_blocked, approval_status
         FROM users WHERE email = $1`,
        [normalizedEmail]
    );

    const user = userRes.rows[0];
    if (!user) throw { statusCode: 401, message: 'Invalid email or password.' };

    const isMatch = await bcrypt.compare(payload.password, user.password_hash);
    if (!isMatch) throw { statusCode: 401, message: 'Invalid email or password.' };

    // Approval & Suspension Status Checks
    if (user.approval_status === 'PENDING') {
        throw {
            statusCode: 403,
            message: 'Your registration is awaiting Super Admin approval. Check your email soon.',
        };
    }

    if (user.approval_status === 'REJECTED') {
        throw {
            statusCode: 403,
            message: 'Your registration request was rejected by Super Admin.',
        };
    }

    if (user.approval_status === 'SUSPENDED' || !user.is_active) {
        throw {
            statusCode: 403,
            message: 'Your account has been suspended by Super Admin.',
        };
    }

    if (user.is_blocked) {
        throw { statusCode: 403, message: 'Your account is blocked. Contact Super Admin.' };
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

    const tokenPayload = { id: user.id, role: user.role, email: user.email };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await pool.query(
        `INSERT INTO user_sessions (user_id, refresh_token_hash, user_agent, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [user.id, hashToken(refreshToken), userAgent || 'unknown', expiresAt]
    );

    return {
        accessToken,
        refreshToken,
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