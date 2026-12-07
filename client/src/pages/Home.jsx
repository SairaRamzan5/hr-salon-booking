import { Link } from 'react-router-dom';

const highlights = [
  { t: 'Hair', d: 'Cuts, colour, highlights and smoothing treatments' },
  { t: 'Skin', d: 'Glow, cleansing and anti-aging facials' },
  { t: 'Nails', d: 'Classic and gel manicures and pedicures' },
  { t: 'Makeup', d: 'Soft glam, party and evening makeup looks' },
  { t: 'Spa', d: 'Aromatherapy, hot stone and relaxing massage' },
  { t: 'Bridal', d: 'Trials, makeup and styling for your big day' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="eyebrow">Salon &amp; Spa</p>
          <h1>Look good. Feel better. Book in seconds.</h1>
          <p className="lead">
            Choose your service, pick a time that suits you and we’ll have your chair ready.
          </p>
          <div className="row">
            <Link to="/services" className="btn btn-primary btn-lg">
              Book an appointment
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Create account
            </Link>
          </div>
        </div>
      </section>

      <section className="container pad">
        <h2 className="section-title">What we do</h2>
        <div className="grid grid-4">
          {highlights.map((h) => (
            <Link to={`/services?category=${h.t}`} key={h.t} className="card highlight">
              <h3>{h.t}</h3>
              <p className="muted">{h.d}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
