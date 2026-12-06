const nodemailer = require("nodemailer");

const APP_NAME = "E7M";
const WEBSITE_URL = "https://e7gzly.elmoparmg.com";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: String(process.env.SMTP_PORT) === "465",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("✅ SMTP email service connected");
  } catch (error) {
    console.error("❌ SMTP CONNECTION ERROR:", error.message);
  }
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const sendAccountEmail = async ({
  to,
  subject,
  introduction,
  actionText,
  actionHtml,
  expiry,
  ignoreMessage,
  reason,
}) => {
  const websiteUrl = process.env.APP_WEBSITE_URL?.trim() || WEBSITE_URL;

  const text = [
    "Hello,",
    "",
    introduction,
    "",
    actionText,
    "",
    expiry,
    ignoreMessage,
    "",
    reason,
    `${APP_NAME}: ${websiteUrl}`,
  ].join("\n");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,sans-serif;">
  <main style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;padding:35px;box-sizing:border-box;">
    <h2 style="color:#123c88;">${escapeHtml(subject)}</h2>
    <p style="color:#444;line-height:1.6;">${escapeHtml(introduction)}</p>

    ${actionHtml}

    <p style="color:#555;">${escapeHtml(expiry)}</p>
    <p style="color:#555;">${escapeHtml(ignoreMessage)}</p>

    <hr style="border:0;border-top:1px solid #eee;margin:30px 0;">
    <footer style="color:#555;font-size:13px;line-height:1.6;">
      <p>${escapeHtml(reason)}</p>
      <p>
        <a href="${escapeHtml(websiteUrl)}" style="color:#123c88;">
          ${APP_NAME}
        </a>
      </p>
    </footer>
  </main>
</body>
</html>`;

  return transporter.sendMail({
    from: `"${APP_NAME}" <${process.env.SMTP_FROM}>`,
    to,
    replyTo: process.env.SMTP_REPLY_TO?.trim() || process.env.SMTP_FROM,
    subject,
    text,
    html,
  });
};

const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const expiresIn = process.env.PASSWORD_RESET_EXPIRES_MINUTES || 30;

  return sendAccountEmail({
    to,
    subject: "Reset Your E7M Password",
    introduction: "We received a request to reset your E7M account password.",
    actionText: `Reset your password: ${resetUrl}`,
    actionHtml: `
      <p style="margin:30px 0;">
        <a href="${escapeHtml(resetUrl)}"
           style="display:inline-block;padding:14px 28px;background:#38a935;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">
          Reset Password
        </a>
      </p>`,
    expiry: `This link will expire in ${expiresIn} minutes.`,
    ignoreMessage: "If you did not request a password reset, you can ignore this email.",
    reason: "You received this email because a password reset was requested for your E7M account.",
  });
};

const sendEmailVerificationOtp = async ({ to, otp }) => {
  const code = String(otp).replace(/\s+/g, "");
  const expiresIn = process.env.EMAIL_VERIFICATION_OTP_EXPIRES_MINUTES || 10;

  return sendAccountEmail({
    to,
    subject: "Verify Your E7M Email",
    introduction: "Enter the code below to verify your email address.",
    actionText: code,
    actionHtml: `
      <p style="margin:30px 0;text-align:center;">
        <span dir="ltr"
              style="display:inline-block;padding:18px 35px;background:#38a935;color:#fff;border-radius:10px;font-size:30px;font-weight:bold;letter-spacing:normal;white-space:nowrap;">${escapeHtml(code)}</span>
      </p>`,
    expiry: `This code will expire in ${expiresIn} minutes.`,
    ignoreMessage: "If you did not request email verification, you can ignore this email.",
    reason: "You received this email because this address was used to request email verification for an E7M account.",
  });
};

module.exports = {
  transporter,
  verifyEmailConnection,
  sendPasswordResetEmail,
  sendEmailVerificationOtp,
};