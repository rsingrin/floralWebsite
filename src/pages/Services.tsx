import { Link } from 'react-router';

const SERVICES = [
  { title: 'Weddings', body: 'Bridal bouquets, boutonnieres, ceremony arches, and reception centerpieces.' },
  { title: 'Events', body: 'Corporate gatherings, launches, and parties with florals scaled to the space.' },
  { title: 'Sympathy', body: 'Thoughtful arrangements and standing sprays delivered with care.' },
  { title: 'Installations', body: 'Hanging florals, flower walls, and statement pieces for big moments.' },
];

export function Services() {
  return (
    <section className="container">
      <h1>Services</h1>
      <p className="lead">Every arrangement is designed around your event. Edit this page to list your offerings and starting prices.</p>
      <div className="grid-2">
        {SERVICES.map((s) => (
          <article key={s.title} className="card">
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </article>
        ))}
      </div>
      <p><Link to="/book" className="btn">Start a booking request</Link></p>
    </section>
  );
}
