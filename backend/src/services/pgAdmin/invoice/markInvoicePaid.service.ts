// src/services/pgAdmin/invoice/markInvoicePaid.service.ts
import pool from '../../../config/db.js';

export const markInvoicePaidService = async (
    adminId: number,
    invoiceId: number,
    paymentMode?: string,
    customPaidAmount?: number
) => {
    const checkRes = await pool.query<{
        id: number;
        amount: string;
        paid_amount: string;
        status: string;
    }>(
        `SELECT id, amount, paid_amount, status
         FROM rent_invoices
         WHERE id = $1 AND admin_id = $2
         LIMIT 1`,
        [invoiceId, adminId]
    );

    if (checkRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Invoice not found or unauthorized.',
        };
    }

    const invoice = checkRes.rows[0];
    const totalAmount = Number(invoice.amount || 0);
    const nextPaidAmount =
        customPaidAmount !== undefined && !Number.isNaN(Number(customPaidAmount))
            ? Math.min(totalAmount, Number(customPaidAmount))
            : totalAmount;

    const nextStatus = nextPaidAmount >= totalAmount ? 'PAID' : 'PARTIAL';
    const mode = (paymentMode || 'UPI').trim().toUpperCase();

    const updateRes = await pool.query<{
        id: number;
        amount: string;
        paid_amount: string;
        status: 'PAID' | 'PARTIAL';
        payment_mode: string;
        paid_at: Date;
    }>(
        `UPDATE rent_invoices
         SET paid_amount = $1,
             status = $2,
             payment_mode = $3,
             paid_at = CURRENT_TIMESTAMP
         WHERE id = $4 AND admin_id = $5
         RETURNING id, amount, paid_amount, status, payment_mode, paid_at`,
        [nextPaidAmount, nextStatus, mode, invoiceId, adminId]
    );

    const updated = updateRes.rows[0];
    return {
        id: String(updated.id),
        amount: Number(updated.amount),
        paidAmount: Number(updated.paid_amount),
        status: updated.status,
        paymentMode: updated.payment_mode,
        paidAt: updated.paid_at.toISOString(),
    };
};