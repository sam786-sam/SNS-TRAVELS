import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: +(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'user@example.com',
    pass: process.env.SMTP_PASS || 'password'
  }
});

export async function sendEmail({ to, subject, html }) {
  if (!to) return;
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || 'SNS Travels <no-reply@snstravels.com>',
      to, subject, html
    });
  } catch (e) { console.warn('Email send failed:', e.message); }
}
