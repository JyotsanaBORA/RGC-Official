import nodemailer from 'nodemailer';

const LOGO_URL = 'https://www.reddingtonglobal.com/assets/img/trial-logo-opt.png';

/**
 * Configure Nodemailer transport.
 * Falls back to simulation mode if SMTP credentials are not present in .env.local.
 */
function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === '465',
    auth: { user, pass },
  });
}

const escapeHtml = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * One-time follow-up to a lead who started a consultation form without submitting it
 */
export async function sendBookingReminderEmail({ order, customer }) {
  const recipient = customer?.email;
  if (!recipient) {
    return { success: false, reason: 'No recipient email' };
  }

  const rawFirstName = (customer?.name || '').trim().split(/\s+/)[0];
  const firstName = escapeHtml(rawFirstName || 'there');
  const serviceName = escapeHtml(order?.service || 'Strategic Business Consultancy');
  const interestedPlan = escapeHtml(order?.interestedPlan || order?.notes?.interested_plan || '');
  const fromAddress = process.env.SMTP_FROM || '"Reddington Global Consultancy Pvt Ltd" <sales@reddingtonglobal.com>';
  const whatsappText = encodeURIComponent(`Hi, I started an enquiry for ${order?.service || 'your services'} and have a question.`);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
        .box { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
        .header { background: #ffffff; color: #17145c; padding: 32px 36px; border-bottom: 2px solid #5d9678; }
        .brand { font-size: 19px; font-weight: 800; letter-spacing: 0.04em; color: #17145c; }
        .body { padding: 32px 36px; }
        .detail-box { background: #f1f5ef; border-left: 4px solid #5d9678; padding: 14px 18px; margin: 20px 0; border-radius: 0 6px 6px 0; }
        .book-btn { display: inline-block; background: #c44d18; color: #ffffff; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 999px; margin: 8px 8px 0 0; }
        .wa-btn { display: inline-block; background: #26533d; color: #ffffff; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 999px; margin: 8px 0 0; }
        .footer { padding: 24px 36px; background: #f8fafc; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="box">
        <div class="header">
          <img src="${LOGO_URL}" alt="Reddington Global Consultancy" style="max-height: 48px; width: auto; display: block; margin-bottom: 14px;" />
          <div class="brand">REDDINGTON GLOBAL CONSULTANCY PVT LTD</div>
          <div style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-top: 6px;">Your Consultation Enquiry</div>
        </div>
        <div class="body">
          <h2 style="margin: 0 0 8px; font-size: 20px; color: #0f172a;">Hi ${firstName},</h2>
          <p style="margin: 0 0 16px; font-size: 14px; color: #64748b; line-height: 1.6;">
            Thank you for your interest in Reddington Global and for reaching out to us. We noticed you started a consultation enquiry on our website but didn't get a chance to submit it.
          </p>

          <div class="detail-box">
            <strong style="font-size: 13px; color: #0f172a;">You showed interest in:</strong>
            <p style="margin: 4px 0 0; font-size: 13px; color: #64748b;">${serviceName}${interestedPlan ? ` &middot; ${interestedPlan}` : ''}</p>
          </div>

          <p style="font-size: 14px; color: #64748b; margin: 0 0 6px; line-height: 1.6;">
            <strong style="color: #0f172a;">Which service are you looking for?</strong> Simply reply to this email with a line or two about your requirement, and our team will get back to you with the right solution. We help businesses with:
          </p>
          <ul style="font-size: 14px; color: #64748b; margin: 0 0 16px; padding-left: 20px; line-height: 1.7;">
            <li>BPO: sales, back office and customer care</li>
            <li>Website development, AI &amp; SaaS solutions</li>
            <li>Bookkeeping, accountancy and payroll</li>
            <li>Digital marketing, performance management and recruitment</li>
          </ul>

          <p style="font-size: 14px; color: #64748b; margin: 0 0 6px; line-height: 1.6;">
            When you're ready, you can request a 1-on-1 call with a senior consultant for a recommended plan, timeline and written quote.
          </p>

          <a href="https://www.reddingtonglobal.com/#contact" class="book-btn">Request a callback &rarr;</a>
          <a href="https://wa.me/919818224995?text=${whatsappText}" class="wa-btn">Chat on WhatsApp</a>

          <p style="font-size: 13px; color: #64748b; margin-top: 24px; line-height: 1.6;">
            Prefer to talk? Call us at <a href="tel:+919818224995" style="color: #26533d; font-weight: 700;">+91 98182 24995</a>. We look forward to working with you.
          </p>
          <p style="font-size: 14px; color: #0f172a; margin: 16px 0 0; line-height: 1.6;">
            Warm regards,<br/>
            <strong>Team Reddington Global</strong>
          </p>
        </div>
        <div class="footer">
          You're receiving this one-time email because you started an enquiry on reddingtonglobal.com. We won't send another.<br/>
          &copy; ${new Date().getFullYear()} Reddington Global Consultancy Pvt Ltd. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[Reminder Email Simulation] To: ${recipient} | Service: ${order?.service}`);
    return { success: true, simulated: true };
  }

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      bcc: process.env.SMTP_BCC || 'sales@reddingtonglobal.com',
      subject: `Thank you for your interest${rawFirstName ? `, ${rawFirstName}` : ''}: how can we help?`,
      html,
    });
    console.log('[Reminder Email Sent]', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[Reminder Email Error]', error);
    return { success: false, error: error.message };
  }
}
