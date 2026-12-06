import { Link } from 'react-router';

export function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Custom floral design</p>
          <h1>Flowers for the moments you'll remember</h1>
          <p className="lead">
            Seasonal, hand-arranged florals for weddings, celebrations, and gatherings of every size.
          </p>
          <div className="actions">
            <Link to="/book" className="btn">Request a consultation</Link>
            <Link to="/gallery" className="btn btn-ghost">See our work</Link>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="grid-3">
          <article className="card">
            <h3>1. Tell us about your event</h3>
            <p>Share your date, venue, and the feel you're after through our booking form.</p>
          </article>
          <article className="card">
            <h3>2. Meet for a consultation</h3>
            <p>We'll talk palette, blooms, and budget, then send you a tailored proposal.</p>
          </article>
          <article className="card">
            <h3>3. We handle the rest</h3>
            <p>From bouquets to installations, we design, deliver, and set up on the day.</p>
          </article>
        </div>
      </section>
    </>
  );
}
