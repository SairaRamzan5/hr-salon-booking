import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function Book() {
  const { serviceId } = useParams();
  const [service, setService] = useState(null);
  const [date, setDate] = useState(todayStr());
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/services/${serviceId}`)
      .then((r) => setService(r.data))
      .catch((e) => setError(errMsg(e)));
  }, [serviceId]);

  const loadSlots = () => {
    if (!date) return;
    setLoadingSlots(true);
    setTime('');
    api
      .get('/bookings/availability', { params: { serviceId, date } })
      .then((r) => setSlots(r.data.slots))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoadingSlots(false));
  };

  useEffect(loadSlots, [serviceId, date]);

  const anyAvailable = useMemo(() => slots.some((s) => s.available), [slots]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', { serviceId, date, startTime: time, notes });
      setBooking(data);
    } catch (err) {
      setError(errMsg(err));
      loadSlots(); // refresh in case the slot was taken
    } finally {
      setSubmitting(false);
    }
  };

  if (booking) {
    return (
      <div className="container narrow pad">
        <div className="card center">
          <h2>Booking requested ✓</h2>
          <p>
            <strong>{booking.service.name}</strong>
            <br />
            {booking.date} · {booking.startTime} – {booking.endTime}
          </p>
          <p className="muted">Status: {booking.status}. We’ll confirm it shortly.</p>
          <div className="row center-row">
            <Link to="/my-bookings" className="btn btn-primary">
              View my bookings
            </Link>
            <Link to="/services" className="btn btn-outline">
              Book another
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container narrow pad">
      <h2 className="section-title">Book your appointment</h2>
      {service && (
        <div className="card summary">
          <div>
            <h3>{service.name}</h3>
            <p className="muted">{service.duration} min</p>
          </div>
          <strong>Rs. {service.price.toLocaleString()}</strong>
        </div>
      )}

      <form onSubmit={submit} className="card form">
        {error && <p className="alert alert-error">{error}</p>}

        <label>
          Date
          <input type="date" value={date} min={todayStr()} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <div>
          <span className="label">Available times</span>
          {loadingSlots ? (
            <p className="muted">Checking availability…</p>
          ) : !anyAvailable ? (
            <p className="muted">No free slots on this day. Try another date.</p>
          ) : (
            <div className="slots">
              {slots.map((s) => (
                <button
                  type="button"
                  key={s.time}
                  disabled={!s.available}
                  className={`slot ${time === s.time ? 'active' : ''}`}
                  onClick={() => setTime(s.time)}
                >
                  {s.time}
                </button>
              ))}
            </div>
          )}
        </div>

        <label>
          Notes (optional)
          <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything we should know?" />
        </label>

        <button className="btn btn-primary btn-block" disabled={!time || submitting}>
          {submitting ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </div>
  );
}
