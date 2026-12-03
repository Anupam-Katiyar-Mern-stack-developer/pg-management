import nodemailer from "nodemailer/lib/nodemailer";
const createTransporter = () => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

export const sendAdminApprovalEmail = async (
    toEmail: string,
    adminName: string
): Promise<void> => {
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
    const transporter = createTransporter();

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #4f46e5; margin-bottom: 8px;">StayFlow Account Approved</h2>
            <p style="color: #334155; font-size: 14px;">Hi <strong>${adminName}</strong>,</p>
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">
                Good news! Super Admin has verified and approved your PG Admin registration request on <strong>StayFlow</strong>.
            </p>
            <p style="color: #334155; font-size: 14px;">
                You can now log in to your dashboard, list your PG properties, and manage tenants:
            </p>
            <a href="${loginUrl}" style="display: inline-block; margin-top: 12px; padding: 10px 20px; background-color: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">
                Log In to PG Admin Dashboard
            </a>
            <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">
                If you did not request this account, please ignore this email.
            </p>
        </div>
    `;

    if (!transporter) {
        console.log(`📧 [DEV MAIL PREVIEW] Approval Email to ${toEmail} -> Login: ${loginUrl}`);
        return;
    }

    await transporter.sendMail({
        from: `"StayFlow Support" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject: 'Your StayFlow PG Admin Account is Approved!',
        html,
    });
};

export const sendAdminRejectionEmail = async (
    toEmail: string,
    adminName: string,
    reason?: string
): Promise<void> => {
    const transporter = createTransporter();

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #e11d48; margin-bottom: 8px;">StayFlow Registration Update</h2>
            <p style="color: #334155; font-size: 14px;">Hi <strong>${adminName}</strong>,</p>
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">
                Your PG Admin registration request on StayFlow could not be approved at this time.
            </p>
            ${reason ? `<p style="color: #475569; font-size: 13px;"><strong>Reason:</strong> ${reason}</p>` : ''}
            <p style="color: #64748b; font-size: 13px;">You may contact StayFlow support for further clarification.</p>
        </div>
    `;

    if (!transporter) {
        console.log(`📧 [DEV MAIL PREVIEW] Rejection Email to ${toEmail}`);
        return;
    }

    await transporter.sendMail({
        from: `"StayFlow Support" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject: 'Update on Your StayFlow PG Admin Registration',
        html,
    });
}