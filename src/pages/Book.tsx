import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import {
  EVENT_TYPES,
  validateBookingRequest,
  type BookingRequestInput,
  type FieldErrors,
} from '../../shared/booking';
import { SelectField, TextArea, TextField } from '../components/Field';
import { submitBookingRequest } from '../lib/api';

export function Book() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const raw = Object.fromEntries(new FormData(e.currentTarget));

    const check = validateBookingRequest(raw);
    if (!check.ok) return setErrors(check.errors);
    setErrors({});

    setSubmitting(true);
    const res = await submitBookingRequest({ ...check.value, website: String(raw.website ?? '') } as BookingRequestInput);
    setSubmitting(false);

    if (res.ok) return navigate('/book/thanks');
    if (res.errors) setErrors(res.errors);
    setFormError(res.message ?? 'Please fix the highlighted fields.');
  }

  return (
    <section className="container narrow">
      <h1>Book a consultation</h1>
      <p className="lead">Tell us a little about your event and we'll be in touch within two business days.</p>

      <form className="form" onSubmit={onSubmit} noValidate>
        <div className="grid-2">
          <TextField label="Your name" name="name" required autoComplete="name" error={errors.name} />
          <TextField label="Email" name="email" type="email" required autoComplete="email" error={errors.email} />
          <TextField label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
          <SelectField label="Event type" name="event_type" required options={EVENT_TYPES} error={errors.event_type} />
          <TextField label="Event date" name="event_date" type="date" error={errors.event_date} />
          <TextField label="Guest count" name="guest_count" type="number" min={0} inputMode="numeric" error={errors.guest_count} />
        </div>
        <TextField label="Venue" name="venue" error={errors.venue} />
        <TextField label="Floral budget" name="budget" hint="A rough range is fine, e.g. $1,500–$3,000" error={errors.budget} />
        <TextArea label="Tell us about your vision" name="message" hint="Colors, flowers you love, inspiration links…" error={errors.message} />

        {/* Honeypot — hidden from people, tempting to bots. */}
        <div className="hp" aria-hidden="true">
          <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        {formError && <p className="error" role="alert">{formError}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send request'}
        </button>
      </form>
    </section>
  );
}
