// src/services/auth/login.service.ts
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import  pool  from '../../config/db.js';
import type {
    AdminPermissions,
    DbUserRow,
    LoginBody,
} from '../../types/auth.types.js';

export const loginService = async (payload: LoginBody) => {
    const normalizedEmail = payload.email.toLowerCase().trim();

    const userRes = await pool.query<DbUserRow>(
        `SELECT id, login_id, name, email, phone, password_hash, role, is_active, is_blocked
         FROM users
         WHERE email = $1`,
        [normalizedEmail]
    );

    if (userRes.rows.length === 0) {
        throw { statusCode: 401, message: 'Invalid email or password.' };
    }

    const user = userRes.rows[0];

    if (user.is_blocked) {
        throw { statusCode: 403, message: 'Your account is blocked. Contact Super Admin.' };
    }

    if (!user.is_active) {
        throw { statusCode: 403, message: 'Your account is currently suspended.' };
    }

    const isMatch = await bcrypt.compare(payload.password, user.password_hash);
    if (!isMatch) {
        throw { statusCode: 401, message: 'Invalid email or password.' };
    }

    let permissions: AdminPermissions | undefined;
    if (user.role === 'ADMIN') {
        const permRes = await pool.query<AdminPermissions>(
            `SELECT allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment
             FROM admin_permissions
             WHERE admin_id = $1`,
            [user.id]
        );
        permissions = permRes.rows[0] ?? {
            allowed_pg_count: 1,
            can_use_invoicing: false,
            can_use_ticketing: false,
            can_use_online_payment: false,
        };
    }

    const secret = process.env.JWT_SECRET as string;
    const options: SignOptions = {
        expiresIn: (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn']) || '7d',
    };
    const token = jwt.sign(
        { id: user.id, role: user.role, email: user.email },
        secret,
        options
    );

    return {
        token,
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