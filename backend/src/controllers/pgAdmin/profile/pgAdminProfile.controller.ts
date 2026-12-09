// src/controllers/pgAdmin/profile/pgAdminProfile.controller.ts
import type { Request, Response } from 'express';
import { getPgAdminProfileService } from '../../../services/pgAdmin/profile/getPgAdminProfile.service.js';
import { updatePgAdminProfileService } from '../../../services/pgAdmin/profile/updatePgAdminProfile.service.js';
import { changePgAdminPasswordService } from '../../../services/pgAdmin/profile/changePgAdminPassword.service.js';
import {
    uploadPgAdminKycDocService,
    deletePgAdminKycDocService,
} from '../../../services/pgAdmin/profile/uploadPgAdminKycDoc.service.js';

export const getPgAdminProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const profile = await getPgAdminProfileService(adminId);
        res.status(200).json({ success: true, profile });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to load profile.',
        });
    }
};

export const updatePgAdminProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const updated = await updatePgAdminProfileService(adminId, {
            name: req.body?.name,
            phone: req.body?.phone,
        });

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: updated,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to update profile.',
        });
    }
};

export const changePgAdminPasswordController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        await changePgAdminPasswordService(adminId, {
            currentPassword: req.body?.currentPassword,
            newPassword: req.body?.newPassword,
        });

        res.status(200).json({
            success: true,
            message: 'Password updated successfully.',
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to change password.',
        });
    }
};

export const uploadPgAdminKycDocController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const files = (req.files as Express.Multer.File[]) || [];
        const documents = await uploadPgAdminKycDocService(adminId, {
            docType: req.body?.docType || 'ID_PROOF',
            docNumber: req.body?.docNumber || null,
            files,
        });

        res.status(201).json({
            success: true,
            message: 'Documents uploaded and submitted to Super Admin for verification.',
            documents,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to upload KYC documents.',
        });
    }
};

export const deletePgAdminKycDocController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        const docId = Number(req.params.docId);
        if (!adminId || !docId) {
            res.status(400).json({ success: false, message: 'Invalid request.' });
            return;
        }

        const result = await deletePgAdminKycDocService(adminId, docId);
        res.status(200).json({
            success: true,
            message: 'Document deleted successfully.',
            data: result,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to delete document.',
        });
    }
};