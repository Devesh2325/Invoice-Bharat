/** Sends email through Resend. RESEND_API_KEY and EMAIL_FROM_ADDRESS are set on the server only. */

const settings = () => ({
  apiKey: (process.env.RESEND_API_KEY || '').trim(),
  from: (process.env.EMAIL_FROM_ADDRESS || '').trim(),
});

export function isEmailConfigured(): boolean {
  const { apiKey, from } = settings();
  return Boolean(apiKey && from);
}

export async function sendEmail(message: { to: string; subject: string; text: string }): Promise<void> {
  const { apiKey, from } = settings();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [message.to], subject: message.subject, text: message.text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Email service replied ${res.status}`);
}
