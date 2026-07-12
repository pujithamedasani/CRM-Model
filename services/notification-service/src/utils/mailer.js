const nodemailer = require('nodemailer');
const { createLogger } = require('../../../../shared/src/middleware/logger');

const logger = createLogger('notification-service');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

transporter.verify((err, success) => {
  if (err) {
    logger.error(' Gmail SMTP connection failed:', err.message);
  } else {
    logger.info(' Gmail SMTP ready');
  }
});

async function sendEmail({ to, subject, html, text, attachments = [] }) {
  try {
    const info = await transporter.sendMail({
      from:    `"${process.env.COMPANY_NAME || 'CRM System'}" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
      text,
      attachments,
    });
    logger.info(` Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(` Email failed to ${to}:`, err.message);
    throw err;
  }
}

function sendWelcomeEmail(to, name, role, tempPassword) {
  return sendEmail({
    to,
    subject: `Welcome to ${process.env.COMPANY_NAME || 'CRM'} — Your Account is Ready`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a5f; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">${process.env.COMPANY_NAME || 'CRM System'}</h1>
        </div>
        <div style="padding: 30px; background: #f8fafc;">
          <h2>Welcome, ${name}! </h2>
          <p>Your account has been created with the role of <strong>${role}</strong>.</p>
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb;">
            <p><strong>Email:</strong> ${to}</p>
            <p><strong>Temporary Password:</strong> <code>${tempPassword}</code></p>
          </div>
          <p style="color: #ef4444; margin-top: 15px;">Please change your password after first login.</p>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login"
             style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px;
                    text-decoration: none; border-radius: 6px; margin-top: 20px;">
            Login Now →
          </a>
        </div>
        <div style="padding: 15px; text-align: center; color: #9ca3af; font-size: 12px;">
          © ${new Date().getFullYear()} ${process.env.COMPANY_NAME || 'CRM System'}. All rights reserved.
        </div>
      </div>
    `,
  });
}

function sendInvoiceEmail(to, customerName, invoiceNumber, pdfBuffer) {
  return sendEmail({
    to,
    subject: `Invoice ${invoiceNumber} from ${process.env.COMPANY_NAME || 'CRM'}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <div style="background: #1e3a5f; padding: 20px;"><h1 style="color:white;margin:0;">Invoice</h1></div>
        <div style="padding: 30px;">
          <p>Dear <strong>${customerName}</strong>,</p>
          <p>Please find attached your invoice <strong>${invoiceNumber}</strong>.</p>
          <p>If you have any questions, please reply to this email.</p>
          <p>Thank you for your business!</p>
        </div>
      </div>
    `,
    attachments: pdfBuffer ? [{ filename: `${invoiceNumber}.pdf`, content: pdfBuffer, contentType: 'application/pdf' }] : [],
  });
}

function sendLeaveNotification(to, employeeName, leaveType, status, startDate, endDate) {
  const isApproved = status === 'approved';
  return sendEmail({
    to,
    subject: `Leave Request ${isApproved ? 'Approved ' : 'Rejected '}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <div style="background: ${isApproved ? '#16a34a' : '#dc2626'}; padding: 20px;">
          <h2 style="color:white;margin:0;">Leave ${status.charAt(0).toUpperCase() + status.slice(1)}</h2>
        </div>
        <div style="padding: 30px;">
          <p>Dear <strong>${employeeName}</strong>,</p>
          <p>Your <strong>${leaveType}</strong> leave request has been <strong>${status}</strong>.</p>
          <p>Period: ${new Date(startDate).toLocaleDateString('en-IN')} to ${new Date(endDate).toLocaleDateString('en-IN')}</p>
        </div>
      </div>
    `,
  });
}

function sendSalaryNotification(to, employeeName, month, year, netPay) {
  return sendEmail({
    to,
    subject: `Salary Credited — ${month} ${year}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <div style="background: #1e3a5f; padding: 20px;"><h2 style="color:white;margin:0;">Salary Slip</h2></div>
        <div style="padding: 30px;">
          <p>Dear <strong>${employeeName}</strong>,</p>
          <p>Your salary for <strong>${month} ${year}</strong> has been processed.</p>
          <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; border-left: 4px solid #16a34a;">
            <p style="margin:0; font-size: 20px;"><strong>Net Pay: ₹ ${Number(netPay).toLocaleString('en-IN')}</strong></p>
          </div>
        </div>
      </div>
    `,
  });
}

module.exports = { sendEmail, sendWelcomeEmail, sendInvoiceEmail, sendLeaveNotification, sendSalaryNotification };
