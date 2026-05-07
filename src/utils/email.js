const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendVerificationEmail = async (email, name, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/api/auth/verify-email/${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "BoardEase – Verify Your Email Address",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;border:1px solid #e5e7eb;border-radius:8px;">
        <h2 style="color:#1f2937;">Welcome to BoardEase, ${name}! 👋</h2>
        <p style="color:#4b5563;">Thanks for registering. Please verify your email to activate your account.</p>
        <a href="${verifyUrl}"
          style="display:inline-block;margin-top:16px;padding:12px 24px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;">
          Verify Email
        </a>
        <p style="color:#9ca3af;margin-top:24px;font-size:13px;">
          This link expires in 24 hours. If you did not register, ignore this email.
        </p>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail };
