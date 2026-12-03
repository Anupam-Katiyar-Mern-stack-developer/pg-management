// src/scripts/seedSuperAdmin.ts
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import  pool  from '../config/db.js';

dotenv.config();

const SUPER_ADMIN_DATA = {
    name: process.env.SUPER_ADMIN_NAME || 'Anupam Super Admin',
    email: (process.env.SUPER_ADMIN_EMAIL || 'superadmin@stayflow.in').toLowerCase().trim(),
    phone: process.env.SUPER_ADMIN_PHONE || '9999999999',
    password: process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123',
};

const seedSuperAdmin = async (): Promise<void> => {
    try {
        const passwordHash = await bcrypt.hash(SUPER_ADMIN_DATA.password, 10);

        const result = await pool.query<{
            id: number;
            name: string;
            email: string;
            role: string;
        }>(
            `INSERT INTO users (name, email, phone, password_hash, role, is_active, is_blocked)
             VALUES ($1, $2, $3, $4, 'SUPER_ADMIN', TRUE, FALSE)
             ON CONFLICT (email)
             DO UPDATE SET
                name = EXCLUDED.name,
                phone = EXCLUDED.phone,
                password_hash = EXCLUDED.password_hash,
                role = 'SUPER_ADMIN',
                is_active = TRUE,
                is_blocked = FALSE
             RETURNING id, name, email, role`,
            [
                SUPER_ADMIN_DATA.name,
                SUPER_ADMIN_DATA.email,
                SUPER_ADMIN_DATA.phone,
                passwordHash,
            ]
        );

        const admin = result.rows[0];
        console.log('\n✅ Super Admin ready in PostgreSQL:');
        console.table([
            {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                password: SUPER_ADMIN_DATA.password,
                role: admin.role,
            },
        ]);
    } catch (err) {
        console.error('❌ Failed to seed Super Admin:', err);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

seedSuperAdmin();