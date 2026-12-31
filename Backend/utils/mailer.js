import nodemailer from "nodemailer";

const LOGO_URL =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/SriKshetra%20Residency%2003.webp";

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

const getFromHeader = () => {
  const fromName = (process.env.SMTP_FROM_NAME || "SriKhetra Residency").replace(/^"|"$/g, "");
  const fromEmail = (process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || "").trim();
  return `"${fromName}" <${fromEmail}>`;
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const buildEmailLayout = ({ badgeText, badgeBg = "#fde68a", badgeColor = "#0b2f45", heading, bodyHtml }) => `
  <div style="margin:0;padding:28px 16px;background:#f6efe2;font-family:'Segoe UI',Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #eedfc1;box-shadow:0 16px 36px rgba(11,47,69,0.12);">
      <tr>
        <td style="background:linear-gradient(135deg,#072233 0%,#0b2f45 55%,#14839f 100%);padding:26px 28px;text-align:center;border-bottom:4px solid #d9a441;">
          <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:8px 16px;margin-bottom:14px;">
            <img src="${LOGO_URL}" alt="SriKhetra Residency" style="height:48px;width:auto;display:block;border:0;" />
          </div>
          <div style="margin-bottom:8px;">
            <span style="display:inline-block;padding:4px 12px;border-radius:999px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">
              ${badgeText}
            </span>
          </div>
          <h1 style="margin:0;color:#ffffff;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;">
            ${heading}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;color:#0b2f45;">
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="background:#fffcf5;border-top:1px solid #f1e6d2;padding:18px 28px;text-align:center;color:#64748b;font-size:12px;line-height:1.6;">
          <strong style="color:#0b2f45;">SriKhetra Residency</strong> · Jagannath Puri, Odisha<br />
          Need assistance? Reply to this email or contact our front desk anytime.
        </td>
      </tr>
    </table>
  </div>
`;

export const sendOtpEmail = async ({ to, name = "Guest", otp }) => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: getFromHeader(),
    to,
    subject: "Password Reset OTP - SriKhetra Residency",
    html: buildEmailLayout({
      badgeText: "Security Verification",
      heading: "Reset Your Password",
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:15px;">Hello <strong>${name}</strong>,</p>
        <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.6;">
          Use the one-time password (OTP) below to verify your email and set a new password. This code expires in <strong>10 minutes</strong>.
        </p>
        <div style="text-align:center;margin:22px 0;">
          <span style="display:inline-block;padding:14px 30px;border-radius:12px;background:#fff8eb;border:1.5px dashed #d9a441;font-size:30px;font-weight:800;letter-spacing:8px;color:#0b2f45;">
            ${otp}
          </span>
        </div>
        <p style="margin:16px 0 0;font-size:12.5px;color:#64748b;">
          If you did not request a password reset, please ignore this email.
        </p>
      `,
    }),
  });
};

export const sendAccountCreatedEmail = async ({ to, name = "Guest", phone = "" }) => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: getFromHeader(),
    to,
    subject: "Welcome to SriKhetra Residency - Account Created",
    html: buildEmailLayout({
      badgeText: "Welcome Guest",
      badgeBg: "#dcfce7",
      badgeColor: "#166534",
      heading: "Your Account Is Ready!",
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:15px;">Namaste <strong>${name}</strong>,</p>
        <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.6;">
          Thank you for creating your guest account with <strong>SriKhetra Residency, Puri</strong>. You can now book rooms seamlessly, download invoices, and manage your reservations anytime.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fffdf8;border:1px solid #eedfc1;border-radius:12px;margin-bottom:18px;">
          <tr>
            <td style="padding:12px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Registered Name</td>
            <td style="padding:12px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${name}</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Email Address</td>
            <td style="padding:12px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${to}</td>
          </tr>
          ${
            phone
              ? `<tr>
                  <td style="padding:12px 16px;font-size:13px;color:#64748b;">Phone Number</td>
                  <td style="padding:12px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;">${phone}</td>
                </tr>`
              : ""
          }
        </table>
        <p style="margin:0;font-size:13.5px;color:#475569;">We look forward to hosting you soon!</p>
      `,
    }),
  });
};

export const sendOrderConfirmedEmail = async ({ to, booking, pdfBuffer }) => {
  if (!to) return;
  const transporter = getTransporter();
  const attachments = pdfBuffer
    ? [
        {
          filename: `Invoice-${booking.code || "booking"}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ]
    : [];

  await transporter.sendMail({
    from: getFromHeader(),
    to,
    subject: `Booking Confirmed (${booking.code}) - SriKhetra Residency`,
    attachments,
    html: buildEmailLayout({
      badgeText: "Booking Confirmed",
      badgeBg: "#dcfce7",
      badgeColor: "#166534",
      heading: "Your Stay Is Confirmed!",
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:15px;">Dear <strong>${booking.name || "Guest"}</strong>,</p>
        <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.6;">
          Your payment has been received and your reservation at <strong>SriKhetra Residency</strong> is confirmed. Your PDF invoice is attached to this email.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fffdf8;border:1px solid #eedfc1;border-radius:12px;margin-bottom:18px;">
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Booking Reference</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:800;color:#1d4ed8;text-align:right;border-bottom:1px solid #f1e6d2;">${booking.code}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Room Type</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${booking.room}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Check-In</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${fmtDate(booking.checkIn)}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Check-Out</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${fmtDate(booking.checkOut)}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Rooms &amp; Guests</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${booking.roomsCount || 1} Room(s) · ${booking.guests || 1} Guest(s)</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Amount Paid</td>
            <td style="padding:11px 16px;font-size:15px;font-weight:800;color:#15803d;text-align:right;border-bottom:1px solid #f1e6d2;">₹${Number(booking.paid || booking.amount || 0).toLocaleString("en-IN")}</td>
          </tr>
          ${
            booking.razorpayPaymentId
              ? `<tr>
                  <td style="padding:11px 16px;font-size:13px;color:#64748b;">Payment ID</td>
                  <td style="padding:11px 16px;font-size:12.5px;font-family:monospace;color:#0b2f45;text-align:right;">${booking.razorpayPaymentId}</td>
                </tr>`
              : ""
          }
        </table>
      `,
    }),
  });
};

export const sendPaymentFailedEmail = async ({ to, booking, failureReason = "" }) => {
  if (!to) return;
  const transporter = getTransporter();
  await transporter.sendMail({
    from: getFromHeader(),
    to,
    subject: `Payment Failed for Booking (${booking.code}) - SriKhetra Residency`,
    html: buildEmailLayout({
      badgeText: "Payment Failed",
      badgeBg: "#fee2e2",
      badgeColor: "#991b1b",
      heading: "Action Required: Complete Your Payment",
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:15px;">Dear <strong>${booking.name || "Guest"}</strong>,</p>
        <p style="margin:0 0 16px;font-size:14px;color:#475569;line-height:1.6;">
          Your payment for booking <strong>${booking.code}</strong> could not be completed.
        </p>
        ${
          failureReason
            ? `<div style="padding:12px 14px;border-radius:10px;background:#fee2e2;color:#991b1b;font-size:13px;font-weight:600;margin-bottom:16px;">
                Reason: ${failureReason}
              </div>`
            : ""
        }
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fffdf8;border:1px solid #eedfc1;border-radius:12px;margin-bottom:18px;">
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Booking Reference</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:800;color:#1d4ed8;text-align:right;border-bottom:1px solid #f1e6d2;">${booking.code}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Room Type</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${booking.room}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;border-bottom:1px solid #f1e6d2;">Stay Dates</td>
            <td style="padding:11px 16px;font-size:13.5px;font-weight:700;color:#0b2f45;text-align:right;border-bottom:1px solid #f1e6d2;">${fmtDate(booking.checkIn)} → ${fmtDate(booking.checkOut)}</td>
          </tr>
          <tr>
            <td style="padding:11px 16px;font-size:13px;color:#64748b;">Amount Due</td>
            <td style="padding:11px 16px;font-size:15px;font-weight:800;color:#dc2626;text-align:right;">₹${Number(booking.amount || 0).toLocaleString("en-IN")}</td>
          </tr>
        </table>
        <p style="margin:0;font-size:13.5px;color:#475569;line-height:1.6;">
          You can retry payment anytime by opening <strong>My Profile → My Booking</strong> on our website and clicking <strong>Pay Now</strong>.
        </p>
      `,
    }),
  });
};
