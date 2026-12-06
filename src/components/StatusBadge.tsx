import { STATUS_LABELS, type BookingStatus } from '../../shared/booking';

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>;
}
