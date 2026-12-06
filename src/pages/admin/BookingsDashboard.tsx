import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BOOKING_STATUSES,
  STATUS_LABELS,
  type BookingRequest,
  type BookingStatus,
} from '../../../shared/booking';
import { StatusBadge } from '../../components/StatusBadge';
import { confirmConsultation } from '../../lib/api';
import { supabase } from '../../lib/supabase';

const fetchBookings = async () =>
  await supabase.from('booking_requests').select('*').order('created_at', { ascending: false });

const fmtDate = (d: string | null | undefined) => (d ? new Date(d).toLocaleDateString() : '—');

export function BookingsDashboard() {
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<BookingStatus | 'open'>('open');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const apply = useCallback(({ data, error }: Awaited<ReturnType<typeof fetchBookings>>) => {
    setError(error?.message ?? null);
    setBookings((data as BookingRequest[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBookings().then(apply);
  }, [apply]);

  const refresh = () => {
    setLoading(true);
    fetchBookings().then(apply);
  };

  const visible = useMemo(
    () =>
      bookings.filter((b) =>
        filter === 'open' ? !['declined', 'archived'].includes(b.status) : b.status === filter,
      ),
    [bookings, filter],
  );
  const selected = bookings.find((b) => b.id === selectedId) ?? null;

  const replace = (b: BookingRequest) => setBookings((list) => list.map((x) => (x.id === b.id ? b : x)));

  return (
    <>
      <div className="toolbar">
        <h1>Booking requests</h1>
        <div>
          <select value={filter} onChange={(e) => setFilter(e.target.value as BookingStatus | 'open')}>
            <option value="open">Open</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>{' '}
          <button className="btn btn-small btn-ghost" onClick={refresh}>Refresh</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="split">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Received</th><th>Name</th><th>Event</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="muted">Loading…</td></tr>
              ) : visible.length === 0 ? (
                <tr><td colSpan={5} className="muted">No requests.</td></tr>
              ) : (
                visible.map((b) => (
                  <tr
                    key={b.id}
                    className={b.id === selectedId ? 'selected' : undefined}
                    onClick={() => setSelectedId(b.id)}
                  >
                    <td>{fmtDate(b.created_at)}</td>
                    <td>{b.name}</td>
                    <td>{b.event_type}</td>
                    <td>{b.event_date ?? '—'}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selected && <BookingDetail key={selected.id} booking={selected} onChange={replace} />}
      </div>
    </>
  );
}

function BookingDetail({ booking: b, onChange }: { booking: BookingRequest; onChange: (b: BookingRequest) => void }) {
  const [notes, setNotes] = useState(b.admin_notes ?? '');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function update(patch: Partial<BookingRequest>) {
    setBusy(true);
    const { data, error } = await supabase
      .from('booking_requests')
      .update(patch)
      .eq('id', b.id)
      .select('*')
      .single();
    setBusy(false);
    if (error) return setMsg(error.message);
    onChange(data as BookingRequest);
    setMsg('Saved.');
  }

  async function schedule(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const local = String(form.get('when'));
    if (!local) return;
    const when = new Date(local); // datetime-local is interpreted in the admin's timezone
    setBusy(true);
    const res = await confirmConsultation({
      id: b.id,
      consultation_at: when.toISOString(),
      when_label: when.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' }),
      note: String(form.get('note') ?? '') || undefined,
    });
    setBusy(false);
    if ('booking' in res && res.booking) onChange(res.booking as BookingRequest);
    setMsg(res.ok ? 'Consultation scheduled and confirmation emailed.' : res.message ?? 'Failed.');
  }

  return (
    <aside className="card detail">
      <h2>{b.name}</h2>
      <p>
        <a href={`mailto:${b.email}`}>{b.email}</a>
        {b.phone && <> · <a href={`tel:${b.phone}`}>{b.phone}</a></>}
      </p>
      <dl>
        <dt>Event</dt><dd>{b.event_type}</dd>
        <dt>Date</dt><dd>{b.event_date ?? '—'}</dd>
        <dt>Venue</dt><dd>{b.venue ?? '—'}</dd>
        <dt>Guests</dt><dd>{b.guest_count ?? '—'}</dd>
        <dt>Budget</dt><dd>{b.budget ?? '—'}</dd>
        <dt>Consultation</dt>
        <dd>{b.consultation_at ? new Date(b.consultation_at).toLocaleString() : '—'}</dd>
      </dl>
      {b.message && <blockquote>{b.message}</blockquote>}

      <label className="field">
        Status
        <select
          value={b.status}
          disabled={busy}
          onChange={(e) => update({ status: e.target.value as BookingStatus })}
        >
          {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </label>

      <label className="field">
        Private notes
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button className="btn btn-small btn-ghost" disabled={busy} onClick={() => update({ admin_notes: notes || null })}>
        Save notes
      </button>

      <form className="form schedule" onSubmit={schedule}>
        <h3>Schedule consultation</h3>
        <label className="field">When<input type="datetime-local" name="when" required /></label>
        <label className="field">Note to customer (optional)
          <textarea name="note" rows={2} placeholder="e.g. We'll meet at the studio, 123 Main St." />
        </label>
        <button className="btn btn-small" type="submit" disabled={busy}>Confirm &amp; email customer</button>
      </form>

      {msg && <p className="muted small" role="status">{msg}</p>}
    </aside>
  );
}
