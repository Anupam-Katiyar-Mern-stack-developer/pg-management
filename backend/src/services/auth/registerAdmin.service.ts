import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import pool from "../../config/db";
import {
    AdminPermissions, DbUserRow,
    RegisterAdminBody,
} from '../../types/auth.types.js';

export const registerAdminService = async (payload: RegisterAdminBody) => {
    const { name, email, phone, password } = payload;
    const normalizedEmail = email.toLowerCase().trim();

    const client = await pool.connect();
    const onError = (err: Error) => {
        console.error("Checked-out PostgreSQL client error:", err);
    };
    client.on("error", onError);

    try {

        await client.query('BEGIN');

        const existing = await client.query<{ id: number }>(
            `select id from users where email = $1`, [normalizedEmail]
        );

        if (existing.rows.length > 0) {
            await client.query('ROLLBACK');
            throw { statusCode: 409, message: "An account with this email already exists." };
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const userRes = await client.query<Pick<DbUserRow, 'id' | 'name' | 'email' | 'phone' | 'role'>
        >(
            `insert into users (name,email,phone,password_hash ,role)
            values ($1,$2,$3,$4,'ADMIN')
            returning id,name,email,phone,role`, [name.trim(), normalizedEmail, phone.trim(), passwordHash]

        );

        const newUser = userRes.rows[0];

        const permRes = await client.query<AdminPermissions>(
            `insert into admin_permissions (
        admin_id, allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment
    )
    values ($1, 1, TRUE, TRUE, FALSE)
    RETURNING allowed_pg_count, can_use_invoicing, can_use_ticketing, can_use_online_payment`, // <-- Add comma here
            [newUser.id]
        );


        await client.query('COMMIT');

        const secret = process.env.JWT_SECRET as string;

        const options: SignOptions = {
            expiresIn: (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn']) || '7d',
        };

        const token = jwt.sign(
            { id: newUser.id, role: newUser.role, email: newUser.email },
            secret,
            options
        );

        return {
            token,
            user: {
                id: String(newUser.id),
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                permissions: permRes.rows[0],
            }
        }

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.removeListener("error", onError);
        client.release();
    }
}