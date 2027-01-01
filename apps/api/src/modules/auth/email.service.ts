
import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (
  email: string,
  resetUrl: string,
): Promise<void> => {
  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: 'Reset Your Event Marketplace Password',

    text: `
You requested a password reset for your Event Marketplace account.

Use the following link to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request this password reset, please ignore this email.
    `,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #253047;">
        <h2 style="color: #2563eb;">Event Marketplace</h2>

        <h3>Password Reset Request</h3>

        <p>
          We received a request to reset your Event Marketplace account password.
        </p>

        <p>Click the button below to create a new password:</p>

        <a
          href="${resetUrl}"
          style="
            display: inline-block;
            padding: 12px 24px;
            background-color: #2563eb;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          "
        >
          Reset Password
        </a>

        <p style="margin-top: 24px;">
          This link expires in <strong>15 minutes</strong>.
        </p>

        <p>
          If you did not request this password reset, you can safely ignore this email.
        </p>

        <hr />

        <p style="font-size: 12px; color: #777;">
          Event Marketplace
        </p>
      </div>
    `,
  });
};
