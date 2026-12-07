import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api';

const CATEGORIES = ['All', 'Hair', 'Skin', 'Nails', 'Makeup', 'Spa', 'Bridal', 'Other'];

export default function Services() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get('/services', { params: category !== 'All' ? { category } : {} })
      .then((r) => setServices(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="container pad">
      <h2 className="section-title">Our services</h2>

      <div className="chips">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`chip ${c === category ? 'active' : ''}`}
            onClick={() => setParams(c === 'All' ? {} : { category: c })}
          >
            {c}
          </button>
        ))}
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {loading ? (
        <p className="muted">Loading services…</p>
      ) : services.length === 0 ? (
        <p className="muted">No services in this category yet.</p>
      ) : (
        <div className="grid grid-3">
          {services.map((s) => (
            <div className="card service" key={s._id}>
              <span className="tag">{s.category}</span>
              <h3>{s.name}</h3>
              <p className="muted">{s.description}</p>
              <div className="service-meta">
                <span>Rs. {s.price.toLocaleString()}</span>
                <span className="muted">{s.duration} min</span>
              </div>
              <Link to={`/book/${s._id}`} className="btn btn-primary btn-block">
                Book now
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
