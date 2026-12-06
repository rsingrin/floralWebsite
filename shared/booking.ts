// Shared between the React app (src/) and the Vercel functions (api/).
// Keep this file dependency-free so it bundles cleanly on both sides.

export const EVENT_TYPES = [
  'Wedding',
  'Elopement',
  'Corporate event',
  'Party / celebration',
  'Funeral / memorial',
  'Other',
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const BOOKING_STATUSES = [
  'new',
  'contacted',
  'consultation_scheduled',
  'booked',
  'declined',
  'archived',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const STATUS_LABELS: Record<BookingStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  consultation_scheduled: 'Consultation scheduled',
  booked: 'Booked',
  declined: 'Declined',
  archived: 'Archived',
};

/** What the public booking form submits. */
export interface BookingRequestInput {
  name: string;
  email: string;
  phone?: string;
  event_type: EventType;
  event_date?: string; // YYYY-MM-DD
  venue?: string;
  guest_count?: number;
  budget?: string;
  message?: string;
  /** Honeypot: real users never fill this in. */
  website?: string;
}

/** A row in public.booking_requests. */
export interface BookingRequest extends Omit<BookingRequestInput, 'website'> {
  id: string;
  created_at: string;
  status: BookingStatus;
  consultation_at: string | null;
  admin_notes: string | null;
}

/** A row in public.gallery_images. */
export interface GalleryImage {
  id: string;
  created_at: string;
  storage_path: string;
  caption: string | null;
  sort_order: number;
  published: boolean;
}

export type FieldErrors = Partial<Record<keyof BookingRequestInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const trimOrUndefined = (v: unknown, max: number): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const t = v.trim();
  return t ? t.slice(0, max) : undefined;
};

/**
 * Validates and normalizes untrusted input. Used for instant feedback in the
 * form AND as the authoritative check in the API (never trust the client).
 */
export function validateBookingRequest(
  raw: unknown,
): { ok: true; value: Omit<BookingRequestInput, 'website'> } | { ok: false; errors: FieldErrors } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const name = trimOrUndefined(r.name, 120);
  const email = trimOrUndefined(r.email, 254)?.toLowerCase();
  const event_type = r.event_type as EventType;
  const event_date = trimOrUndefined(r.event_date, 10);
  const guestRaw = r.guest_count;
  const guest_count =
    guestRaw === undefined || guestRaw === null || guestRaw === '' ? undefined : Number(guestRaw);

  if (!name) errors.name = 'Please tell us your name.';
  if (!email || !EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
  if (!EVENT_TYPES.includes(event_type)) errors.event_type = 'Please choose an event type.';
  if (event_date && !DATE_RE.test(event_date)) errors.event_date = 'Please use a valid date.';
  if (guest_count !== undefined && (!Number.isInteger(guest_count) || guest_count < 0 || guest_count > 100000)) {
    errors.guest_count = 'Guest count must be a whole number.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      name: name!,
      email: email!,
      phone: trimOrUndefined(r.phone, 40),
      event_type,
      event_date,
      venue: trimOrUndefined(r.venue, 200),
      guest_count,
      budget: trimOrUndefined(r.budget, 60),
      message: trimOrUndefined(r.message, 4000),
    },
  };
}
