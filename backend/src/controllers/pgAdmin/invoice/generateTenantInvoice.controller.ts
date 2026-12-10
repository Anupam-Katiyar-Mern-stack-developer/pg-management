// src/controllers/pgAdmin/invoice/generateTenantInvoice.controller.ts
import type { Request, Response } from 'express';
import {
    generateBulkTenantInvoicesService,
    generateSingleTenantInvoiceService,
} from '../../../services/pgAdmin/invoice/generateTenantInvoice.service.js';

export const generateSingleTenantInvoiceController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const tenantId = Number(req.body?.tenantId);
        if (!tenantId || Number.isNaN(tenantId)) {
            res.status(400).json({
                success: false,
                message: 'Valid tenantId is required.',
            });
            return;
        }

        const invoice = await generateSingleTenantInvoiceService(adminId, {
            tenantId,
            billingMonth: req.body?.billingMonth,
            rentAmount:
                req.body?.rentAmount !== undefined && req.body?.rentAmount !== ''
                    ? Number(req.body.rentAmount)
                    : undefined,
            electricityAmount:
                req.body?.electricityAmount !== undefined &&
                req.body?.electricityAmount !== ''
                    ? Number(req.body.electricityAmount)
                    : 0,
            dueDate: req.body?.dueDate,
        });

        res.status(201).json({
            success: true,
            message: `Invoice ${invoice.invoiceNumber} generated successfully.`,
            invoice,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to generate invoice.',
        });
    }
};

export const generateBulkTenantInvoicesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const result = await generateBulkTenantInvoicesService(adminId, {
            billingMonth: req.body?.billingMonth,
            dueDate: req.body?.dueDate,
        });

        res.status(201).json({
            success: true,
            message: `${result.createdCount} invoice(s) generated for ${result.billingMonth}.`,
            data: result,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to generate bulk invoices.',
        });
    }
};