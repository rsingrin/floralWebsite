import type { BookingRequestInput, FieldErrors } from '../../shared/booking';
import { supabase } from './supabase';

export type ApiResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; message?: string; errors?: FieldErrors };

async function post<T>(path: string, body: unknown, auth = false): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const { data } = await supabase.auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  try {
    const res = await fetch(path, { method: 'POST', headers, body: JSON.stringify(body) });
    return (await res.json()) as ApiResult<T>;
  } catch {
    return { ok: false, message: 'Network error — please try again.' };
  }
}

export const submitBookingRequest = (input: BookingRequestInput) =>
  post<{ id: string }>('/api/booking-request', input);

export const confirmConsultation = (body: {
  id: string;
  consultation_at: string;
  when_label: string;
  note?: string;
}) => post('/api/admin/confirm-consultation', body, true);
