// src/services/pgAdmin/invoice/generateTenantInvoice.service.ts
import crypto from 'crypto';
import pool from '../../../config/db.js';
import type {
    GenerateBulkInvoicesInput,
    GenerateSingleInvoiceInput,
    RentInvoiceItem,
} from '../../../types/pgAdminInvoice.types.js';

const getCurrentBillingMonth = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
};

const getDefaultDueDate = (): string => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
};

const generateInvoiceNumber = (billingMonth: string): string => {
    const compactMonth = billingMonth.replace('-', '');
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `INV-${compactMonth}-${suffix}`;
};

// 1. Single Tenant 1-Click Invoice Generate (Rent + Bijli Bill -> rent_invoices)
export const generateSingleTenantInvoiceService = async (
    adminId: number,
    input: GenerateSingleInvoiceInput
): Promise<RentInvoiceItem> => {
    const billingMonth = (input.billingMonth || getCurrentBillingMonth()).trim();
    const dueDate = input.dueDate || getDefaultDueDate();

    // Verify tenant belongs to this PG Admin & fetch user_id + monthly_rent
    const tenantRes = await pool.query<{
        id: number;
        user_id: number;
        property_id: number | null;
        bed_label: string | null;
        monthly_rent: string;
        name: string;
        login_id: string;
        phone: string;
        pg_name: string | null;
        room_number: string | null;
    }>(
        `SELECT
            tp.id,
            tp.user_id,
            tp.property_id,
            tp.bed_label,
            tp.monthly_rent,
            u.name,
            u.login_id,
            u.phone,
            p.name AS pg_name,
            r.room_number
         FROM tenant_profiles tp
         INNER JOIN users u ON tp.user_id = u.id
         LEFT JOIN pg_properties p ON tp.property_id = p.id
         LEFT JOIN pg_rooms r ON tp.room_id = r.id
         WHERE (tp.id = $1 OR tp.user_id = $1)
           AND tp.admin_id = $2
           AND u.role = 'TENANT'
         LIMIT 1`,
        [input.tenantId, adminId]
    );

    if (tenantRes.rows.length === 0) {
        throw {
            statusCode: 404,
            message: 'Tenant not found or unauthorized.',
        };
    }

    const tenant = tenantRes.rows[0];

    // Check duplicate invoice using tenant.user_id (FK -> users.id)
    const existingCheck = await pool.query<{ id: number }>(
        `SELECT id FROM rent_invoices
         WHERE tenant_id = $1 AND billing_month = $2
         LIMIT 1`,
        [tenant.user_id, billingMonth]
    );

    if (existingCheck.rows.length > 0) {
        throw {
            statusCode: 409,
            message: `Invoice for ${billingMonth} already exists for ${tenant.name}.`,
        };
    }

    const rentAmount =
        input.rentAmount !== undefined && !Number.isNaN(Number(input.rentAmount))
            ? Number(input.rentAmount)
            : Number(tenant.monthly_rent || 0);

    const electricityAmount = Number(input.electricityAmount || 0);
    const totalAmount = Number((rentAmount + electricityAmount).toFixed(2));
    const invoiceNumber = generateInvoiceNumber(billingMonth);

    const insertRes = await pool.query<{
        id: number;
        invoice_number: string;
        tenant_id: number;
        admin_id: number;
        property_id: number | null;
        billing_month: string;
        rent_amount: string;
        electricity_amount: string;
        amount: string;
        paid_amount: string;
        status: RentInvoiceItem['status'];
        payment_mode: string | null;
        paid_at: Date | null;
        due_date: Date | null;
        created_at: Date;
    }>(
        `INSERT INTO rent_invoices (
            invoice_number,
            tenant_id,
            admin_id,
            property_id,
            billing_month,
            rent_amount,
            electricity_amount,
            amount,
            paid_amount,
            status,
            due_date
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, 'PENDING', $9::date)
         RETURNING *`,
        [
            invoiceNumber,
            tenant.user_id, // users.id (matches rent_invoices_tenant_id_fkey)
            adminId,
            tenant.property_id,
            billingMonth,
            rentAmount,
            electricityAmount,
            totalAmount,
            dueDate,
        ]
    );

    const inv = insertRes.rows[0];
    const amountNum = Number(inv.amount || 0);
    const paidNum = Number(inv.paid_amount || 0);

    return {
        id: String(inv.id),
        invoiceNumber: inv.invoice_number,
        tenantId: String(inv.tenant_id),
        tenantName: tenant.name,
        tenantLoginId: tenant.login_id,
        tenantPhone: tenant.phone,
        adminId: String(inv.admin_id),
        propertyId: inv.property_id ? String(inv.property_id) : null,
        pgName: tenant.pg_name || null,
        roomNumber: tenant.room_number || null,
        bedLabel: tenant.bed_label || null,
        billingMonth: inv.billing_month,
        rentAmount: Number(inv.rent_amount || rentAmount),
        electricityAmount: Number(inv.electricity_amount || electricityAmount),
        amount: amountNum,
        paidAmount: paidNum,
        dueAmount: Math.max(0, amountNum - paidNum),
        status: inv.status,
        paymentMode: inv.payment_mode,
        paidAt: inv.paid_at ? inv.paid_at.toISOString() : null,
        dueDate:
            inv.due_date instanceof Date
                ? inv.due_date.toISOString().split('T')[0]
                : inv.due_date
                ? String(inv.due_date)
                : null,
        createdAt: inv.created_at.toISOString(),
    };
};

// 2. 1-Click Bulk Generate Invoices for All Active Tenants of PG Admin
export const generateBulkTenantInvoicesService = async (
    adminId: number,
    input: GenerateBulkInvoicesInput
): Promise<{ createdCount: number; skippedCount: number; billingMonth: string }> => {
    const billingMonth = (input.billingMonth || getCurrentBillingMonth()).trim();
    const dueDate = input.dueDate || getDefaultDueDate();

    const activeTenantsRes = await pool.query<{
        id: number;
        user_id: number;
        property_id: number | null;
        monthly_rent: string;
    }>(
        `SELECT tp.id, tp.user_id, tp.property_id, tp.monthly_rent
         FROM tenant_profiles tp
         INNER JOIN users u ON tp.user_id = u.id
         WHERE tp.admin_id = $1
           AND u.role = 'TENANT'
           AND u.is_active = TRUE
           AND u.is_blocked = FALSE`,
        [adminId]
    );

    let createdCount = 0;
    let skippedCount = 0;

    for (const tenant of activeTenantsRes.rows) {
        const dup = await pool.query<{ id: number }>(
            `SELECT id FROM rent_invoices
             WHERE tenant_id = $1 AND billing_month = $2
             LIMIT 1`,
            [tenant.user_id, billingMonth]
        );

        if (dup.rows.length > 0) {
            skippedCount += 1;
            continue;
        }

        const rentAmount = Number(tenant.monthly_rent || 0);
        const invoiceNumber = generateInvoiceNumber(billingMonth);

        await pool.query(
            `INSERT INTO rent_invoices (
                invoice_number,
                tenant_id,
                admin_id,
                property_id,
                billing_month,
                rent_amount,
                electricity_amount,
                amount,
                paid_amount,
                status,
                due_date
             )
             VALUES ($1, $2, $3, $4, $5, $6, 0, $6, 0, 'PENDING', $7::date)`,
            [
                invoiceNumber,
                tenant.user_id, // users.id (matches rent_invoices_tenant_id_fkey)
                adminId,
                tenant.property_id,
                billingMonth,
                rentAmount,
                dueDate,
            ]
        );

        createdCount += 1;
    }

    return {
        createdCount,
        skippedCount,
        billingMonth,
    };
};