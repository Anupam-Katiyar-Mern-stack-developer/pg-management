// src/controllers/superAdmin/profile/superAdminProfile.controller.ts
import type { Request, Response } from 'express';
import { getSuperAdminProfileService } from '../../../services/superAdmin/profile/getSuperAdminProfile.service.js';
import { updateSuperAdminProfileService } from '../../../services/superAdmin/profile/updateSuperAdminProfile.service.js';
import { changeSuperAdminPasswordService } from '../../../services/superAdmin/profile/changeSuperAdminPassword.service.js';

export const getSuperAdminProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const superAdminId = req.user?.id;
        if (!superAdminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Super Admin authentication required.',
            });
            return;
        }

        const profile = await getSuperAdminProfileService(superAdminId);

        res.status(200).json({
            success: true,
            profile,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Super Admin Profile Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to load Super Admin profile.',
        });
    }
};

export const updateSuperAdminProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const superAdminId = req.user?.id;
        if (!superAdminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Super Admin authentication required.',
            });
            return;
        }

        // Sirf req.user.id use hoga; body me koi target ID bhejne par bhi ignore hogi
        const updatedProfile = await updateSuperAdminProfileService(superAdminId, {
            name: req.body?.name,
            email: req.body?.email,
            phone: req.body?.phone,
        });

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            profile: updatedProfile,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Update Super Admin Profile Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to update Super Admin profile.',
        });
    }
};

export const changeSuperAdminPasswordController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const superAdminId = req.user?.id;
        if (!superAdminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Super Admin authentication required.',
            });
            return;
        }

        await changeSuperAdminPasswordService(superAdminId, {
            currentPassword: req.body?.currentPassword,
            newPassword: req.body?.newPassword,
        });

        res.status(200).json({
            success: true,
            message: 'Password updated successfully.',
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Change Super Admin Password Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to change password.',
        });
    }
};