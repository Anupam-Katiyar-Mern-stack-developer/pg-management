// src/controllers/tenant/invoice/tenantInvoices.controller.ts
import type { Request, Response } from 'express';
import { getTenantInvoicesService } from '../../../services/tenant/invoice/getTenantInvoices.service.js';
import { getTenantInvoiceByIdService } from '../../../services/tenant/invoice/getTenantInvoiceById.service.js';

export const getTenantInvoicesController = async (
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

        const status = req.query.status as string | undefined;
        const billingMonth = req.query.billingMonth as string | undefined;

        const data = await getTenantInvoicesService(tenantUserId, {
            status,
            billingMonth,
        });

        res.status(200).json({
            success: true,
            summary: data.summary,
            invoices: data.invoices,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Tenant Invoices Controller Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to load your invoices.',
        });
    }
};

export const getTenantInvoiceByIdController = async (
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

        const invoiceId = Number(req.params.invoiceId);
        if (!invoiceId || Number.isNaN(invoiceId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid invoice ID.',
            });
            return;
        }

        const invoice = await getTenantInvoiceByIdService(tenantUserId, invoiceId);

        res.status(200).json({
            success: true,
            invoice,
        });
    } catch (error: any) {
        const statusCode = error?.statusCode || 500;
        if (statusCode === 500) {
            console.error('Get Tenant Invoice By ID Error:', error);
        }
        res.status(statusCode).json({
            success: false,
            message: error?.message || 'Failed to fetch invoice details.',
        });
    }
};