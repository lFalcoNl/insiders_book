import { env } from '../config/env';
import { HttpError } from './http-error';

type Mail = {
  to: { email: string; name: string };
  subject: string;
  text: string;
  html: string;
  replyTo?: { email: string; name: string };
};

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const REQUEST_TIMEOUT_MS = 15000;

const parseSender = (value: string): { name?: string; email: string } => {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (!match) return { email: value.trim() };
  return match[1] ? { name: match[1], email: match[2] } : { email: match[2] };
};

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export const sendMail = async ({ to, subject, text, html, replyTo }: Mail): Promise<void> => {
  if (!env.BREVO_API_KEY) {
    console.log(`[mail] Brevo is not configured. To: ${to.email}\n${subject}\n${text}`);
    return;
  }

  try {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
        accept: 'application/json'
      },
      body: JSON.stringify({
        sender: parseSender(env.MAIL_FROM),
        to: [to],
        replyTo,
        subject,
        textContent: text,
        htmlContent: html
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });

    if (!response.ok) {
      throw new Error(`Brevo responded ${response.status}: ${await response.text()}`);
    }
  } catch (error) {
    console.error('[mail] Sending failed', error);
    throw new HttpError(502, 'Could not send the email. Try again later.');
  }
};
