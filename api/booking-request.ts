import { validateBookingRequest } from '../shared/booking.js';
import { sendOwnerNotification, sendRequestReceived } from './_lib/email.js';
import { json, readJson } from './_lib/http.js';
import { supabaseAdmin } from './_lib/supabaseAdmin.js';

/** POST /api/booking-request — public booking form submission. */
export async function POST(request: Request): Promise<Response> {
  const body = await readJson(request);

  // Honeypot: bots fill hidden fields. Pretend success so they move on.
  if (body && typeof body === 'object' && (body as { website?: string }).website) {
    return json({ ok: true });
  }

  const result = validateBookingRequest(body);
  if (!result.ok) return json({ ok: false, errors: result.errors }, 400);

  const { data, error } = await supabaseAdmin()
    .from('booking_requests')
    .insert(result.value)
    .select('id')
    .single();

  if (error) {
    console.error('Insert failed', error);
    return json({ ok: false, message: 'Could not save your request. Please try again.' }, 500);
  }

  // The request is saved even if email fails; log it and still report success.
  const booking = { ...result.value, id: data.id as string };
  const results = await Promise.allSettled([
    sendOwnerNotification(booking),
    sendRequestReceived(booking),
  ]);
  results.forEach((r) => r.status === 'rejected' && console.error('Email failed', r.reason));

  return json({ ok: true, id: booking.id }, 201);
}
