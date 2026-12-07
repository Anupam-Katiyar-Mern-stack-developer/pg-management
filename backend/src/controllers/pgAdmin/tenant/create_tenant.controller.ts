// src/controllers/pgAdmin/tenant/createTenant.controller.ts
import type { Request, Response } from 'express';
import { createTenantService } from '../../../services/pgAdmin/tenant/create_tenant.service';

export const createTenantController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;

        if (!adminId) {
            res.status(401).json({
                success: false,
                message: 'Unauthorized: Please log in first.',
            });
            return;
        }

        const {
            name,
            email,
            phone,
            propertyId,
            roomId,
            bedLabel,
            aadharNumber,
            permanentAddress,
            emergencyContact,
            monthlyRent,
            securityDeposit,
            joiningDate,
        } = req.body;

        if (!name?.trim() || !email?.trim() || !phone?.trim()) {
            res.status(400).json({
                success: false,
                message: 'Name, email, and phone are required.',
            });
            return;
        }

        // uploadMultipleImages (upload.array('images', 10)) req.files me array deta hai
        const files = req.files as Express.Multer.File[] | undefined;
        const aadharFile = files?.[0];

        const result = await createTenantService(adminId, {
            name,
            email,
            phone,
            propertyId: propertyId ? Number(propertyId) : null,
            roomId: roomId ? Number(roomId) : null,
            bedLabel: bedLabel || null,
            aadharNumber: aadharNumber || null,
            permanentAddress: permanentAddress || null,
            emergencyContact: emergencyContact || null,
            monthlyRent:
                monthlyRent !== undefined && monthlyRent !== '' ? Number(monthlyRent) : 0,
            securityDeposit:
                securityDeposit !== undefined && securityDeposit !== ''
                    ? Number(securityDeposit)
                    : 0,
            joiningDate: joiningDate || undefined,
            aadharFile,
        });

        res.status(201).json({
            success: true,
            message: 'Tenant registered successfully and credentials sent via email.',
            data: result,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        const message =
            error?.message || 'Internal server error while creating tenant.';

        if (statusCode === 500) {
            console.error('Create Tenant Controller Error:', error);
        }

        res.status(statusCode).json({
            success: false,
            message,
        });
    }
};