// src/services/tenant/invoice/getTenantInvoices.service.ts
import pool from '../../../config/db.js';
import type {
    GetTenantInvoicesFilters,
    TenantInvoiceItem,
    TenantInvoicesSummary,
    TenantRentInvoiceStatus,
} from '../../../types/tenantInvoice.types.js';

export const getTenantInvoicesService = async (
    tenantUserId: number,
    filters?: GetTenantInvoicesFilters
): Promise<{
    summary: TenantInvoicesSummary;
    invoices: TenantInvoiceItem[];
}> => {
    const conditions: string[] = ['ri.tenant_id = $1'];
    const values: any[] = [tenantUserId];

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
        WHERE ${conditions.join(' AND ')}
        ORDER BY ri.billing_month DESC, ri.created_at DESC
    `;

    const { rows } = await pool.query(query, values);

    let pendingCount = 0;
    let paidCount = 0;
    let totalBilledAmount = 0;
    let totalPaidAmount = 0;
    let totalDueAmount = 0;

    const invoices: TenantInvoiceItem[] = rows.map((row) => {
        const amount = Number(row.amount || 0);
        const paidAmount = Number(row.paid_amount || 0);
        const dueAmount = Math.max(0, amount - paidAmount);
        const status = row.status as TenantRentInvoiceStatus;

        totalBilledAmount += amount;
        totalPaidAmount += paidAmount;
        totalDueAmount += dueAmount;

        if (status === 'PAID') {
            paidCount += 1;
        } else {
            pendingCount += 1;
        }

        return {
            id: String(row.id),
            invoiceNumber: row.invoice_number,
            billingMonth: row.billing_month,
            rentAmount: Number(row.rent_amount || 0),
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
    });

    return {
        summary: {
            totalInvoices: invoices.length,
            pendingCount,
            paidCount,
            totalBilledAmount,
            totalPaidAmount,
            totalDueAmount,
        },
        invoices,
    };
};