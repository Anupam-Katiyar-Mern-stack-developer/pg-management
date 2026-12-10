// src/controllers/pgAdmin/invoice/getPgAdminInvoices.controller.ts
import type { Request, Response } from 'express';
import { getPgAdminInvoicesService } from '../../../services/pgAdmin/invoice/getPgAdminInvoices.service.js';

export const getPgAdminInvoicesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        if (!adminId) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }

        const tenantId = req.query.tenantId ? Number(req.query.tenantId) : undefined;
        const status = req.query.status as string | undefined;
        const billingMonth = req.query.billingMonth as string | undefined;

        const data = await getPgAdminInvoicesService(adminId, {
            tenantId,
            status,
            billingMonth,
        });

        res.status(200).json({
            success: true,
            summary: data.summary,
            invoices: data.invoices,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to fetch invoices.',
        });
    }
};