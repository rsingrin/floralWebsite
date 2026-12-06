import type { BookingRequest } from '../../shared/booking.js';
import { sendConsultationConfirmation } from '../_lib/email.js';
import { json, readJson } from '../_lib/http.js';
import { requireAdmin, supabaseAdmin } from '../_lib/supabaseAdmin.js';

interface Body {
  id?: string;
  /** ISO timestamp for the consultation. */
  consultation_at?: string;
  /** Human-readable time in the studio's timezone, e.g. "Sat, Mar 14 at 10:00 AM". */
  when_label?: string;
  note?: string;
}

/**
 * POST /api/admin/confirm-consultation
 * Sets a booking's consultation time, marks it scheduled, and emails the customer.
 */
export async function POST(request: Request): Promise<Response> {
  if (!(await requireAdmin(request))) return json({ ok: false, message: 'Unauthorized' }, 401);

  const body = ((await readJson(request)) ?? {}) as Body;
  const when = body.consultation_at ? new Date(body.consultation_at) : null;
  if (!body.id || !when || Number.isNaN(when.getTime()) || !body.when_label) {
    return json({ ok: false, message: 'id, consultation_at and when_label are required' }, 400);
  }

  const { data, error } = await supabaseAdmin()
    .from('booking_requests')
    .update({ consultation_at: when.toISOString(), status: 'consultation_scheduled' })
    .eq('id', body.id)
    .select('*')
    .single<BookingRequest>();

  if (error || !data) return json({ ok: false, message: 'Booking not found' }, 404);

  try {
    await sendConsultationConfirmation(data, body.when_label, body.note?.slice(0, 2000));
  } catch (err) {
    console.error(err);
    return json({ ok: false, message: 'Saved, but the confirmation email failed to send.', booking: data }, 502);
  }

  return json({ ok: true, booking: data });
}
