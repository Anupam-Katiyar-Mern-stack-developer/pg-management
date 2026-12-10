// src/controllers/pgAdmin/invoice/markInvoicePaid.controller.ts
import type { Request, Response } from 'express';
import { markInvoicePaidService } from '../../../services/pgAdmin/invoice/markInvoicePaid.service.js';

export const markInvoicePaidController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const adminId = req.user?.id;
        const invoiceId = Number(req.params.invoiceId);

        if (!adminId || !invoiceId || Number.isNaN(invoiceId)) {
            res.status(400).json({ success: false, message: 'Invalid invoice ID.' });
            return;
        }

        const updated = await markInvoicePaidService(
            adminId,
            invoiceId,
            req.body?.paymentMode,
            req.body?.paidAmount !== undefined ? Number(req.body.paidAmount) : undefined
        );

        res.status(200).json({
            success: true,
            message: `Invoice updated to ${updated.status}.`,
            data: updated,
        });
    } catch (error: any) {
        res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || 'Failed to update invoice payment.',
        });
    }
};