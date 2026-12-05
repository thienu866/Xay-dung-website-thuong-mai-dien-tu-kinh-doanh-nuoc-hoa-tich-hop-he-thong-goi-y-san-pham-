const nodemailer = require("nodemailer");

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) {
    throw new Error("Missing SMTP env: SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // 465 = SSL
    auth: { user, pass },
  });
}

async function sendOtpEmail({ to, otp, name }) {
  const transporter = createTransporter();

  const fromName = process.env.MAIL_FROM_NAME || "Perfumecity";
  const fromEmail = process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER;
  const from = `${fromName} <${fromEmail}>`;

  const subject = "Your OTP code to change email";
  const text = `Hello ${name || ""}\n\nYour OTP code is: ${otp}\nThis code expires in 10 minutes.\n\nIf you did not request this, ignore this email.\n`;
  const html = `
  <div style="font-family:Arial,sans-serif;line-height:1.6">
    <h2 style="margin:0 0 12px">Email change confirmation</h2>
    <p>Hello ${name || "there"},</p>
    <p>Your OTP code is:</p>
    <div style="font-size:28px;letter-spacing:6px;font-weight:700;margin:12px 0">${otp}</div>
    <p>This code expires in <b>10 minutes</b>.</p>
    <p style="color:#666">If you did not request this, please ignore this email.</p>
  </div>`;

  await transporter.sendMail({ from, to, subject, text, html });
}

module.exports = { sendOtpEmail };
