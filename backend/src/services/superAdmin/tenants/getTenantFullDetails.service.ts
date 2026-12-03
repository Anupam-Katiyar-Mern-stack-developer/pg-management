// src/services/superAdmin/tenants/getTenantFullDetails.service.ts
import  pool  from '../../../config/db.js';
import type {
    InvoiceStatus,
    SuperAdminTenantFullDetails,
} from '../../../types/superAdminTenants.types.js';

interface TenantFullJoinedRow {
    id: number;
    login_id: string | null;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    is_blocked: boolean;
    created_at: Date;
    aadhar_number: string | null;
    aadhar_doc_url: string | null;
    permanent_address: string | null;
    emergency_contact: string | null;
    bed_label: string | null;
    monthly_rent: string | null;
    security_deposit: string | null;
    joining_date: Date | null;
    pg_id: number | null;
    pg_name: string | null;
    pg_city: string | null;
    room_number: string | null;
    admin_id: number | null;
    admin_name: string | null;
    admin_email: string | null;
    admin_phone: string | null;
}

interface InvoiceDbRow {
    id: number;
    invoice_number: string;
    billing_month: string;
    amount: string;
    paid_amount: string;
    status: InvoiceStatus;
    payment_mode: string | null;
    paid_at: Date | null;
    due_date: Date | null;
}

export const getTenantFullDetailsService = async (
    tenantId: number
): Promise<SuperAdminTenantFullDetails> => {
    const profileRes = await pool.query<TenantFullJoinedRow>(
        `SELECT
            u.id,
            u.login_id,
            u.name,
            u.email,
            u.phone,
            u.is_active,
            u.is_blocked,
            u.created_at,
            tp.aadhar_number,
            tp.aadhar_doc_url,
            tp.permanent_address,
            tp.emergency_contact,
            tp.bed_label,
            tp.monthly_rent,
            tp.security_deposit,
            tp.joining_date,
            pg.id AS pg_id,
            pg.name AS pg_name,
            pg.city AS pg_city,
            rm.room_number,
            admin_u.id AS admin_id,
            admin_u.name AS admin_name,
            admin_u.email AS admin_email,
            admin_u.phone AS admin_phone
        FROM users u
        LEFT JOIN tenant_profiles tp ON u.id = tp.user_id
        LEFT JOIN users admin_u ON tp.admin_id = admin_u.id
        LEFT JOIN pg_properties pg ON tp.property_id = pg.id
        LEFT JOIN pg_rooms rm ON tp.room_id = rm.id
        WHERE u.id = $1 AND u.role = 'TENANT'`,
        [tenantId]
    );

    const tenant = profileRes.rows[0];
    if (!tenant) {
        throw { statusCode: 404, message: 'Tenant not found.' };
    }

    const invoicesRes = await pool.query<InvoiceDbRow>(
        `SELECT
            id,
            invoice_number,
            billing_month,
            amount,
            paid_amount,
            status,
            payment_mode,
            paid_at,
            due_date
        FROM rent_invoices
        WHERE tenant_id = $1
        ORDER BY created_at DESC`,
        [tenantId]
    );

    let totalBilled = 0;
    let totalPaid = 0;

    const invoices = invoicesRes.rows.map((inv) => {
        const amount = Number(inv.amount || 0);
        const paidAmount = Number(inv.paid_amount || 0);
        totalBilled += amount;
        totalPaid += paidAmount;

        return {
            id: String(inv.id),
            invoiceNumber: inv.invoice_number,
            billingMonth: inv.billing_month,
            amount,
            paidAmount,
            status: inv.status,
            paymentMode: inv.payment_mode,
            paidAt: inv.paid_at ? inv.paid_at.toISOString() : null,
            dueDate: inv.due_date ? inv.due_date.toISOString() : null,
        };
    });

    return {
        id: String(tenant.id),
        loginId: tenant.login_id,
        name: tenant.name,
        email: tenant.email,
        phone: tenant.phone,
        isActive: tenant.is_active,
        isBlocked: tenant.is_blocked,
        createdAt: tenant.created_at.toISOString(),
        kyc: {
            aadharNumber: tenant.aadhar_number,
            aadharDocUrl: tenant.aadhar_doc_url,
            permanentAddress: tenant.permanent_address,
            emergencyContact: tenant.emergency_contact,
        },
        stayDetails: {
            pgId: tenant.pg_id ? String(tenant.pg_id) : null,
            pgName: tenant.pg_name,
            pgCity: tenant.pg_city,
            roomNumber: tenant.room_number,
            bedLabel: tenant.bed_label,
            monthlyRent: Number(tenant.monthly_rent || 0),
            securityDeposit: Number(tenant.security_deposit || 0),
            joiningDate: tenant.joining_date ? tenant.joining_date.toISOString() : null,
        },
        uploadedByAdmin:
            tenant.admin_id && tenant.admin_name && tenant.admin_email
                ? {
                      id: String(tenant.admin_id),
                      name: tenant.admin_name,
                      email: tenant.admin_email,
                      phone: tenant.admin_phone,
                  }
                : null,
        billingSummary: {
            totalBilled,
            totalPaid,
            totalPending: Math.max(0, totalBilled - totalPaid),
            invoices,
        },
    };
};