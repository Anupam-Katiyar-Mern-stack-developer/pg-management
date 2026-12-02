// src/services/auth/logout.service.ts
import pool  from '../../config/db.js';
import { hashToken } from '../../utils/token.util.js';

export const logoutService = async (refreshToken?: string): Promise<void> => {
    if (!refreshToken) return;
    await pool.query('DELETE FROM user_sessions WHERE refresh_token_hash = $1', [
        hashToken(refreshToken),
    ]);
};