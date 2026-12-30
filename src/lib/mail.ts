import 'server-only';

/**
 * Sends enquiries to the team's inbox through Resend. All three settings come
 * from environment variables. Until they are set, the enquiry page offers
 * WhatsApp and email instead, and never says that something was sent.
 */
function settings() {
  const { RESEND_API_KEY: key, ENQUIRY_FROM: from, ENQUIRY_TO: to } = process.env;
  return key && from && to ? { key, from, to } : null;
}

export const mailReady = () => settings() !== null;

/** Resolves only when the provider has accepted the message. */
export async function sendMail(mail: { subject: string; text: string; replyTo?: string }): Promise<void> {
  const config = settings();
  if (!config) throw new Error('The enquiry inbox is not connected');
  const response = await fetch(process.env.RESEND_URL ?? 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      subject: mail.subject,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const answer = (await response.json().catch(() => null)) as { id?: string } | null;
  if (!response.ok || !answer?.id) throw new Error(`The email provider answered ${response.status}`);
}
