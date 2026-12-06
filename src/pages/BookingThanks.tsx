import { Link } from 'react-router';

export function BookingThanks() {
  return (
    <section className="container narrow center">
      <h1>Thank you!</h1>
      <p className="lead">Your request is in. Check your inbox for a confirmation — we'll reach out soon to schedule your consultation.</p>
      <Link to="/" className="btn btn-ghost">Back to home</Link>
    </section>
  );
}
