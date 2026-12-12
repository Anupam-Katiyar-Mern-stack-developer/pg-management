// src/controllers/tenant/profile/tenantProfile.controller.ts
import type { Request, Response } from 'express';
import { getTenantProfileService } from '../../../services/tenant/profile/getTenantProfile.service.js';
import { updateTenantProfileService } from '../../../services/tenant/profile/updateTenantProfile.service.js';
import { changeTenantPasswordService } from '../../../services/tenant/profile/changeTenantPassword.service.js';
import { uploadTenantDocumentService } from '../../../services/tenant/profile/uploadTenantDocument.service.js';

export const getTenantProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        const profile = await getTenantProfileService(tenantUserId);

        res.status(200).json({
            success: true,
            profile,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Tenant Profile Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to load tenant profile.',
        });
    }
};

export const updateTenantProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        const updated = await updateTenantProfileService(tenantUserId, {
            name: req.body?.name,
            email: req.body?.email,
            phone: req.body?.phone,
        });

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: updated,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Update Tenant Profile Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to update profile.',
        });
    }
};

export const changeTenantPasswordController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        await changeTenantPasswordService(tenantUserId, {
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
            console.error('Change Tenant Password Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to change password.',
        });
    }
};

export const uploadTenantDocumentController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const tenantUserId = req.user?.id;
        if (!tenantUserId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Tenant authentication required.',
            });
            return;
        }

        const files = (req.files as Express.Multer.File[]) || [];
        const result = await uploadTenantDocumentService(tenantUserId, files);

        res.status(200).json({
            success: true,
            message: 'ID document uploaded successfully.',
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Upload Tenant Document Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to upload ID document.',
        });
    }
};