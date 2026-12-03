// src/services/auth/registerAdmin.service.ts
import bcrypt from 'bcryptjs';
import  pool  from '../../config/db.js';
import type { DbUserRow, RegisterAdminBody } from '../../types/auth.types.js';

export const registerAdminService = async (payload: RegisterAdminBody) => {
    const { name, email, phone, password } = payload;
    const normalizedEmail = email.toLowerCase().trim();

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const existing = await client.query<{ id: number }>(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existing.rows.length > 0) {
            await client.query('ROLLBACK');
            throw { statusCode: 409, message: 'An account with this email already exists.' };
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // PG Admin ko PENDING aur is_active = FALSE rakho
        const userRes = await client.query<
            Pick<DbUserRow, 'id' | 'name' | 'email' | 'phone' | 'role' | 'approval_status'>
        >(
            `INSERT INTO users (name, email, phone, password_hash, role, is_active, approval_status)
             VALUES ($1, $2, $3, $4, 'ADMIN', FALSE, 'PENDING')
             RETURNING id, name, email, phone, role, approval_status`,
            [name.trim(), normalizedEmail, phone.trim(), passwordHash]
        );

        const newUser = userRes.rows[0];

        // Default permissions row bhi create kar do taaki Super Admin toggle kar sake
        await client.query(
            `INSERT INTO admin_permissions (
                admin_id, allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment
             )
             VALUES ($1, 1, TRUE, TRUE, FALSE)`,
            [newUser.id]
        );

        await client.query('COMMIT');

        return {
            pendingApproval: true,
            user: {
                id: String(newUser.id),
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                approvalStatus: newUser.approval_status,
            },
        };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};