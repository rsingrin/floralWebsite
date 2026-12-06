import { Link } from 'react-router';

export function NotFound() {
  return (
    <section className="container narrow center">
      <h1>Page not found</h1>
      <p><Link to="/">Go home</Link></p>
    </section>
  );
}
