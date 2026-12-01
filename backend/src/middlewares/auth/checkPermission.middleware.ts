// src/middlewares/auth/checkPermission.middleware.ts
import type { NextFunction, Request, Response } from 'express';
import  pool  from '../../config/db';
import type { AdminPermissions } from '../../types/auth.types.js';

type BooleanPermissionKey = Exclude<keyof AdminPermissions, 'allowed_pg_count'>;

export const checkPermission = (permissionKey: BooleanPermissionKey) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<Response | void> => {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized.' });
        }

        // Super Admin ko hamesha full access
        if (req.user.role === 'SUPER_ADMIN') {
            return next();
        }

        try {
            const result = await pool.query<Pick<AdminPermissions, BooleanPermissionKey>>(
                `SELECT can_use_invoicing, can_use_ticketing, can_use_online_payment
                 FROM admin_permissions
                 WHERE admin_id = $1`,
                [req.user.id]
            );

            const perms = result.rows[0];
            if (!perms || !perms[permissionKey]) {
                return res.status(403).json({
                    message: 'Module locked. Contact Super Admin to enable this feature.',
                });
            }

            return next();
        } catch (err) {
            console.error('Permission Check Error:', err);
            return res.status(500).json({ message: 'Error verifying permissions.' });
        }
    };
};