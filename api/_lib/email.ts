import { Resend } from 'resend';
import type { BookingRequest, BookingRequestInput } from '../../shared/booking.js';
import { requireEnv } from './env.js';

// Resend Free: 3,000 emails/month, 100/day. Each booking request sends 2.

let resend: Resend | undefined;
const client = () => (resend ??= new Resend(requireEnv('RESEND_API_KEY')));

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const layout = (body: string) => `
  <div style="font-family:Georgia,serif;max-width:560px;margin:auto;color:#3b3a36;line-height:1.6">
    ${body}
    <p style="margin-top:32px;color:#8a877f;font-size:13px">Floral Studio</p>
  </div>`;

async function send(opts: { to: string; subject: string; html: string; replyTo?: string }) {
  const { error } = await client().emails.send({ from: requireEnv('EMAIL_FROM'), ...opts });
  if (error) throw new Error(`Resend error: ${error.message}`);
}

type NewBooking = Omit<BookingRequestInput, 'website'> & { id: string };

/** Notifies the studio owner that a new request came in. */
export function sendOwnerNotification(b: NewBooking) {
  const rows: [string, unknown][] = [
    ['Name', b.name],
    ['Email', b.email],
    ['Phone', b.phone],
    ['Event', b.event_type],
    ['Date', b.event_date],
    ['Venue', b.venue],
    ['Guests', b.guest_count],
    ['Budget', b.budget],
  ];
  return send({
    to: requireEnv('OWNER_EMAIL'),
    replyTo: b.email,
    subject: `New booking request: ${b.name} (${b.event_type})`,
    html: layout(`
      <h2>New booking request</h2>
      <table cellpadding="4">${rows
        .filter(([, v]) => v !== undefined && v !== '')
        .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${esc(v)}</td></tr>`)
        .join('')}</table>
      ${b.message ? `<p><strong>Message</strong><br>${esc(b.message).replace(/\n/g, '<br>')}</p>` : ''}
    `),
  });
}

/** Lets the customer know their request was received. */
export function sendRequestReceived(b: NewBooking) {
  return send({
    to: b.email,
    subject: 'We received your floral inquiry',
    html: layout(`
      <p>Hi ${esc(b.name)},</p>
      <p>Thank you for reaching out about your ${esc(b.event_type.toLowerCase())}${
        b.event_date ? ` on ${esc(b.event_date)}` : ''
      }. We'll review your request and get back to you within two business days to set up a consultation.</p>
      <p>Warmly,<br>Floral Studio</p>
    `),
  });
}

/** Confirms a scheduled consultation with the customer. */
export function sendConsultationConfirmation(b: BookingRequest, whenLabel: string, note?: string) {
  return send({
    to: b.email,
    subject: 'Your floral consultation is confirmed',
    html: layout(`
      <p>Hi ${esc(b.name)},</p>
      <p>Your consultation is confirmed for <strong>${esc(whenLabel)}</strong>.</p>
      ${note ? `<p>${esc(note).replace(/\n/g, '<br>')}</p>` : ''}
      <p>If you need to reschedule, just reply to this email.</p>
      <p>See you soon,<br>Floral Studio</p>
    `),
  });
}
