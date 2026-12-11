// src/services/tenant/invoice/getTenantInvoiceById.service.ts
import pool from '../../../config/db.js';
import type {
    TenantInvoiceItem,
    TenantRentInvoiceStatus,
} from '../../../types/tenantInvoice.types.js';

export const getTenantInvoiceByIdService = async (
    tenantUserId: number,
    invoiceId: number
): Promise<TenantInvoiceItem> => {
    const query = `
        SELECT
            ri.id,
            ri.invoice_number,
            ri.billing_month,
            COALESCE(ri.rent_amount, ri.amount) AS rent_amount,
            COALESCE(ri.electricity_amount, 0) AS electricity_amount,
            ri.amount,
            COALESCE(ri.paid_amount, 0) AS paid_amount,
            COALESCE(ri.status, 'PENDING') AS status,
            ri.payment_mode,
            ri.paid_at,
            ri.due_date,
            ri.created_at,
            p.name AS pg_name,
            p.address AS pg_address,
            r.room_number,
            tp.bed_label,
            adm.name AS admin_name,
            adm.phone AS admin_phone,
            adm.email AS admin_email
        FROM rent_invoices ri
        LEFT JOIN pg_properties p ON ri.property_id = p.id
        LEFT JOIN tenant_profiles tp ON tp.user_id = ri.tenant_id
        LEFT JOIN pg_rooms r ON tp.room_id = r.id
        LEFT JOIN users adm ON ri.admin_id = adm.id
        WHERE ri.id = $1 AND ri.tenant_id = $2
        LIMIT 1
    `;

    const { rows } = await pool.query(query, [invoiceId, tenantUserId]);

    if (rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Invoice not found or you do not have access to this bill.',
        };
    }

    const row = rows[0];
    const amount = Number(row.amount || 0);
    const paidAmount = Number(row.paid_amount || 0);

    return {
        id: String(row.id),
        invoiceNumber: row.invoice_number,
        billingMonth: row.billing_month,
        rentAmount: Number(row.rent_amount || 0),
        electricityAmount: Number(row.electricity_amount || 0),
        amount,
        paidAmount,
        dueAmount: Math.max(0, amount - paidAmount),
        status: row.status as TenantRentInvoiceStatus,
        paymentMode: row.payment_mode || null,
        paidAt: row.paid_at ? row.paid_at.toISOString() : null,
        dueDate:
            row.due_date instanceof Date
                ? row.due_date.toISOString().split('T')[0]
                : row.due_date
                ? String(row.due_date)
                : null,
        createdAt: row.created_at.toISOString(),
        stayInfo: {
            pgName: row.pg_name || null,
            pgAddress: row.pg_address || null,
            roomNumber: row.room_number || null,
            bedLabel: row.bed_label || null,
        },
        pgAdmin: {
            name: row.admin_name || null,
            phone: row.admin_phone || null,
            email: row.admin_email || null,
        },
    };
};