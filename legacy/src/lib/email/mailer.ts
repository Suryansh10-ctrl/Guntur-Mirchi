import nodemailer from 'nodemailer';
import { ENQUIRY_TYPE_LABELS, QUANTITY_UNIT_LABELS } from '@/lib/market/utils';
import type { EnquiryType, QuantityUnit } from '@/lib/types';

export interface EnquiryEmailPayload {
  referenceCode: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  enquiryType: EnquiryType;
  productOrVariety: string;
  estimatedQuantity: number;
  quantityUnit: QuantityUnit;
  message: string;
  recipientOverride?: string | null;
}

export interface EmailSendResult {
  sent: boolean;
  provider: 'resend' | 'smtp' | 'none';
  error?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function sendEnquiryNotification(
  payload: EnquiryEmailPayload
): Promise<EmailSendResult> {
  const recipient =
    payload.recipientOverride || process.env.ENQUIRY_NOTIFICATION_TO || '';

  if (!recipient) {
    console.warn(
      `[email] Notification skipped for ${payload.referenceCode}: ENQUIRY_NOTIFICATION_TO is not configured.`
    );
    return { sent: false, provider: 'none', error: 'Notification recipient not configured.' };
  }

  const subject = `[Guntur Mirchi Enquiry ${payload.referenceCode}] ${ENQUIRY_TYPE_LABELS[payload.enquiryType]} — ${payload.company}`;

  const textBody = [
    `Reference: ${payload.referenceCode}`,
    `Type: ${ENQUIRY_TYPE_LABELS[payload.enquiryType]}`,
    `Name: ${payload.fullName}`,
    `Company: ${payload.company}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Country: ${payload.country}`,
    `Product / Variety: ${payload.productOrVariety}`,
    `Estimated Quantity: ${payload.estimatedQuantity} ${QUANTITY_UNIT_LABELS[payload.quantityUnit]}`,
    '',
    'Message:',
    payload.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #191716; max-width: 600px; line-height: 1.5;">
      <div style="background: #141211; color: #F5F0E7; padding: 18px 24px; border-bottom: 3px solid #761E27;">
        <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #C8895E;">New Business Enquiry</div>
        <h2 style="margin: 6px 0 0; font-weight: normal; font-family: Georgia, serif;">${escapeHtml(payload.referenceCode)}</h2>
      </div>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
        <tr><td style="padding: 8px; border-bottom: 1px solid #d5cbb9; color: #5C524A; width: 38%;">Enquiry Type</td><td style="padding: 8px; border-bottom: 1px solid #d5cbb9;"><strong>${escapeHtml(ENQUIRY_TYPE_LABELS[payload.enquiryType])}</strong></td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #d5cbb9; color: #5C524A;">Contact</td><td style="padding: 8px; border-bottom: 1px solid #d5cbb9;">${escapeHtml(payload.fullName)} · ${escapeHtml(payload.company)}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #d5cbb9; color: #5C524A;">Email / Phone</td><td style="padding: 8px; border-bottom: 1px solid #d5cbb9;">${escapeHtml(payload.email)} · ${escapeHtml(payload.phone)}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #d5cbb9; color: #5C524A;">Country</td><td style="padding: 8px; border-bottom: 1px solid #d5cbb9;">${escapeHtml(payload.country)}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #d5cbb9; color: #5C524A;">Product / Variety</td><td style="padding: 8px; border-bottom: 1px solid #d5cbb9;">${escapeHtml(payload.productOrVariety)}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #d5cbb9; color: #5C524A;">Quantity Estimate</td><td style="padding: 8px; border-bottom: 1px solid #d5cbb9;">${payload.estimatedQuantity} ${escapeHtml(QUANTITY_UNIT_LABELS[payload.quantityUnit])}</td></tr>
      </table>
      <div style="background: #F5F0E7; padding: 14px 16px; border-left: 3px solid #761E27; font-size: 14px; white-space: pre-wrap;">${escapeHtml(payload.message)}</div>
    </div>
  `;

  // 1. Prefer Resend if configured
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const from = process.env.RESEND_FROM_EMAIL || 'noreply@gunturmirchi.in';
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          reply_to: payload.email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (!resp.ok) {
        const errBody = await resp.text();
        console.error('[email:resend] failed:', resp.status, errBody.slice(0, 200));
        return { sent: false, provider: 'resend', error: `Resend HTTP ${resp.status}` };
      }
      return { sent: true, provider: 'resend' };
    } catch (err) {
      console.error('[email:resend] error:', err);
      return { sent: false, provider: 'resend', error: 'Resend request failed.' };
    }
  }

  // 2. Fallback to SMTP via Nodemailer
  const smtpHost = process.env.SMTP_HOST;
  if (smtpHost) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS || '',
            }
          : undefined,
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@gunturmirchi.in',
        to: recipient,
        replyTo: payload.email,
        subject,
        text: textBody,
        html: htmlBody,
      });

      return { sent: true, provider: 'smtp' };
    } catch (err) {
      console.error('[email:smtp] error:', err);
      return { sent: false, provider: 'smtp', error: 'SMTP delivery failed.' };
    }
  }

  console.warn(
    `[email] Enquiry ${payload.referenceCode} saved, but neither RESEND_API_KEY nor SMTP_HOST is configured.`
  );
  return { sent: false, provider: 'none', error: 'No email transport configured.' };
}
