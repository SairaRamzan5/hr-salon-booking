import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    api
      .get('/bookings/mine')
      .then((r) => setBookings(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="container pad">
      <h2 className="section-title">My bookings</h2>
      {error && <p className="alert alert-error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : bookings.length === 0 ? (
        <p className="muted">
          No bookings yet. <Link to="/services">Browse services</Link>
        </p>
      ) : (
        <div className="list">
          {bookings.map((b) => (
            <div className="card booking-row" key={b._id}>
              <div>
                <h3>{b.service?.name || 'Service removed'}</h3>
                <p className="muted">
                  {b.date} · {b.startTime} – {b.endTime}
                </p>
              </div>
              <div className="booking-actions">
                <span className={`status status-${b.status}`}>{b.status}</span>
                {['pending', 'confirmed'].includes(b.status) && (
                  <button className="btn btn-ghost danger" onClick={() => cancel(b._id)}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
