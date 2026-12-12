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

export interface TenantWelcomeEmailPayload {
    toEmail: string;
    tenantName: string;
    loginId: string;
    tempPassword: string;
    monthlyRent: number;
    securityDeposit: number;
    bedLabel?: string | null;
}

export const sendTenantWelcomeEmail = async (
    payload: TenantWelcomeEmailPayload
): Promise<void> => {
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`;
    const transporter = createTransporter();

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #4f46e5; margin-bottom: 8px;">Welcome to StayFlow!</h2>
            <p style="color: #334155; font-size: 14px;">Hi <strong>${payload.tenantName}</strong>,</p>
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">
                Your PG/Hostel tenant account has been created on <strong>StayFlow</strong>. Use the credentials below to log in to your tenant dashboard:
            </p>
            <div style="background-color: #f8fafc; padding: 14px 16px; border-radius: 8px; margin: 16px 0; font-size: 14px; color: #1e293b;">
                <p style="margin: 4px 0;"><strong>Login ID:</strong> ${payload.loginId}</p>
                <p style="margin: 4px 0;"><strong>Email:</strong> ${payload.toEmail}</p>
                <p style="margin: 4px 0;"><strong>Temporary Password:</strong> ${payload.tempPassword}</p>
                ${payload.bedLabel ? `<p style="margin: 4px 0;"><strong>Assigned Bed:</strong> ${payload.bedLabel}</p>` : ''}
                <p style="margin: 4px 0;"><strong>Monthly Rent:</strong> ₹${payload.monthlyRent}</p>
                <p style="margin: 4px 0;"><strong>Security Deposit:</strong> ₹${payload.securityDeposit}</p>
            </div>
            <a href="${loginUrl}" style="display: inline-block; margin-top: 8px; padding: 10px 20px; background-color: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">
                Log In to Tenant Portal
            </a>
            <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">
                Please change your password after your first login.
            </p>
        </div>
    `;

    if (!transporter) {
        console.log(
            `📧 [DEV MAIL PREVIEW] Tenant Welcome Email to ${payload.toEmail} | Login ID: ${payload.loginId} | Pass: ${payload.tempPassword}`
        );
        return;
    }

    await transporter.sendMail({
        from: `"StayFlow Support" <${process.env.SMTP_USER}>`,
        to: payload.toEmail,
        subject: 'Your StayFlow Tenant Account & Login Credentials',
        html,
    });
};



// ... aapka baaki code (createTransporter, etc.) ...

export const sendPasswordResetOtpEmail = async (
  toEmail: string,
  userName: string,
  loginId: string,
  otp: string
): Promise<void> => {
  const transporter = createTransporter();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #0f172a; margin-bottom: 8px;">Password Reset Request</h2>
      <p style="color: #475569; font-size: 14px;">Hi <strong>${userName}</strong> (${loginId}),</p>
      <p style="color: #475569; font-size: 14px;">
        Apna password reset karne ke liye neeche diya gaya 6-digit OTP use karein. Ye OTP <strong>10 minutes</strong> tak valid hai:
      </p>
      <div style="margin: 24px 0; padding: 16px; background: #eef2ff; border-radius: 12px; text-align: center;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #4338ca;">
          ${otp}
        </span>
      </div>
      <p style="color: #94a3b8; font-size: 12px;">
        Agar aapne ye request nahi ki hai toh is email ko ignore karein.
      </p>
    </div>
  `;

  if (!transporter) {
    console.log(
      `📧 [DEV MAIL PREVIEW] Password Reset OTP to ${toEmail} (${loginId}) -> OTP: ${otp}`
    );
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"StayFlow Support" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Password Reset OTP - StayFlow",
    html,
  });
};
