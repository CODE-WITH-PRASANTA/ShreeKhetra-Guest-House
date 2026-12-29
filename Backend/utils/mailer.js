import nodemailer from "nodemailer";

let cachedTransporter = null;

const getTransporter = () => {
  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim();

  if (!host || !user || !pass) {
    throw new Error("SMTP email configuration is missing on the server.");
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
  }

  return cachedTransporter;
};

export const sendOtpEmail = async ({ to, name = "Guest", otp }) => {
  const transporter = getTransporter();
  const fromName = (process.env.SMTP_FROM_NAME || "SriKhetra Residency").replace(/^"|"$/g, "");
  const fromEmail = (process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || "").trim();

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject: "Password Reset OTP - SriKhetra Residency",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #eedfc1; border-radius: 14px; overflow: hidden; background: #fffdf8;">
        <div style="background: linear-gradient(135deg, #0b2f45 0%, #14839f 100%); padding: 22px 24px; color: #ffffff;">
          <h2 style="margin: 0; font-size: 20px;">SriKhetra Residency</h2>
          <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Password Reset Verification</p>
        </div>
        <div style="padding: 24px; color: #0b2f45;">
          <p style="margin: 0 0 12px; font-size: 15px;">Hello <strong>${name}</strong>,</p>
          <p style="margin: 0 0 18px; font-size: 14px; color: #475569; line-height: 1.6;">
            Use the one-time password (OTP) below to reset your account password. This code is valid for <strong>10 minutes</strong>.
          </p>
          <div style="text-align: center; margin: 20px 0;">
            <span style="display: inline-block; padding: 14px 28px; border-radius: 12px; background: #fff8eb; border: 1.5px dashed #d9a441; font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #0b2f45;">
              ${otp}
            </span>
          </div>
          <p style="margin: 18px 0 0; font-size: 12.5px; color: #64748b;">
            If you did not request a password reset, please ignore this email.
          </p>
        </div>
      </div>
    `,
  });
};
