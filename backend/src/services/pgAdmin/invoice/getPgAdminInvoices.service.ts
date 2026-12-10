// src/services/pgAdmin/invoice/getPgAdminInvoices.service.ts
import pool from '../../../config/db.js';
import type {
    PgAdminInvoicesSummary,
    RentInvoiceItem,
} from '../../../types/pgAdminInvoice.types.js';

export const getPgAdminInvoicesService = async (
    adminId: number,
    filters?: {
        tenantId?: number;
        status?: string;
        billingMonth?: string;
    }
): Promise<{
    summary: PgAdminInvoicesSummary;
    invoices: RentInvoiceItem[];
}> => {
    const conditions: string[] = ['ri.admin_id = $1'];
    const values: any[] = [adminId];

    if (filters?.tenantId && !Number.isNaN(filters.tenantId)) {
        values.push(filters.tenantId);
        conditions.push(`(ri.tenant_id = $${values.length} OR tp.id = $${values.length})`);
    }

    if (
        filters?.status &&
        ['PENDING', 'PARTIAL', 'PAID', 'OVERDUE'].includes(
            filters.status.toUpperCase()
        )
    ) {
        values.push(filters.status.toUpperCase());
        conditions.push(`ri.status = $${values.length}`);
    }

    if (filters?.billingMonth?.trim()) {
        values.push(filters.billingMonth.trim());
        conditions.push(`ri.billing_month = $${values.length}`);
    }

    const query = `
        SELECT
            ri.*,
            u.name AS tenant_name,
            u.login_id AS tenant_login_id,
            u.phone AS tenant_phone,
            tp.bed_label,
            p.name AS pg_name,
            r.room_number
        FROM rent_invoices ri
        INNER JOIN users u ON ri.tenant_id = u.id
        LEFT JOIN tenant_profiles tp ON tp.user_id = u.id
        LEFT JOIN pg_properties p ON ri.property_id = p.id
        LEFT JOIN pg_rooms r ON tp.room_id = r.id
        WHERE ${conditions.join(' AND ')}
        ORDER BY ri.created_at DESC
    `;

    const { rows } = await pool.query(query, values);

    let pendingCount = 0;
    let paidCount = 0;
    let totalBilledAmount = 0;
    let totalCollectedAmount = 0;
    let totalPendingAmount = 0;

    const invoices: RentInvoiceItem[] = rows.map((row) => {
        const amount = Number(row.amount || 0);
        const paidAmount = Number(row.paid_amount || 0);
        const dueAmount = Math.max(0, amount - paidAmount);
        const status = (row.status || 'PENDING') as RentInvoiceItem['status'];

        totalBilledAmount += amount;
        totalCollectedAmount += paidAmount;
        totalPendingAmount += dueAmount;

        if (status === 'PAID') {
            paidCount += 1;
        } else {
            pendingCount += 1;
        }

        return {
            id: String(row.id),
            invoiceNumber: row.invoice_number,
            tenantId: String(row.tenant_id),
            tenantName: row.tenant_name,
            tenantLoginId: row.tenant_login_id,
            tenantPhone: row.tenant_phone,
            adminId: String(row.admin_id),
            propertyId: row.property_id ? String(row.property_id) : null,
            pgName: row.pg_name || null,
            roomNumber: row.room_number || null,
            bedLabel: row.bed_label || null,
            billingMonth: row.billing_month,
            rentAmount: Number(row.rent_amount ?? amount),
            electricityAmount: Number(row.electricity_amount || 0),
            amount,
            paidAmount,
            dueAmount,
            status,
            paymentMode: row.payment_mode || null,
            paidAt: row.paid_at ? row.paid_at.toISOString() : null,
            dueDate:
                row.due_date instanceof Date
                    ? row.due_date.toISOString().split('T')[0]
                    : row.due_date
                    ? String(row.due_date)
                    : null,
            createdAt: row.created_at.toISOString(),
        };
    });

    return {
        summary: {
            totalInvoices: invoices.length,
            pendingCount,
            paidCount,
            totalBilledAmount,
            totalCollectedAmount,
            totalPendingAmount,
        },
        invoices,
    };
};