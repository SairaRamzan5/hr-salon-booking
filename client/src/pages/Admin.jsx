import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];
const CATEGORIES = ['Hair', 'Skin', 'Nails', 'Makeup', 'Spa', 'Bridal', 'Other'];
const emptyService = { name: '', category: 'Hair', description: '', price: '', duration: 30 };

export default function Admin() {
  const [tab, setTab] = useState('bookings');
  return (
    <div className="container pad">
      <h2 className="section-title">Admin dashboard</h2>
      <div className="chips">
        <button className={`chip ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
          Bookings
        </button>
        <button className={`chip ${tab === 'services' ? 'active' : ''}`} onClick={() => setTab('services')}>
          Services
        </button>
      </div>
      {tab === 'bookings' ? <BookingsPanel /> : <ServicesPanel />}
    </div>
  );
}

function BookingsPanel() {
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const load = () =>
    api
      .get('/bookings', { params: { ...(date && { date }), ...(status && { status }) } })
      .then((r) => setBookings(r.data))
      .catch((e) => setError(errMsg(e)));

  useEffect(() => {
    load();
  }, [date, status]);

  const update = async (id, newStatus) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status: newStatus });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <div className="row filters">
        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {(date || status) && (
          <button className="btn btn-ghost" onClick={() => { setDate(''); setStatus(''); }}>
            Clear
          </button>
        )}
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr>
                <td colSpan="5" className="muted">
                  No bookings found.
                </td>
              </tr>
            )}
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.date}</td>
                <td>
                  {b.startTime}–{b.endTime}
                </td>
                <td>
                  {b.user?.name}
                  <br />
                  <span className="muted small">{b.user?.phone || b.user?.email}</span>
                </td>
                <td>{b.service?.name}</td>
                <td>
                  <select
                    className={`status status-${b.status}`}
                    value={b.status}
                    onChange={(e) => update(b._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ServicesPanel() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyService);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api
      .get('/services')
      .then((r) => setServices(r.data))
      .catch((e) => setError(errMsg(e)));

  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form, price: Number(form.price), duration: Number(form.duration) };
    try {
      if (editingId) await api.put(`/services/${editingId}`, body);
      else await api.post('/services', body);
      setForm(emptyService);
      setEditingId(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (s) => {
    setEditingId(s._id);
    setForm({ name: s.name, category: s.category, description: s.description, price: s.price, duration: s.duration });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Remove this service from the menu?')) return;
    try {
      await api.delete(`/services/${id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <>
      <form onSubmit={save} className="card form">
        <h3>{editingId ? 'Edit service' : 'Add a service'}</h3>
        {error && <p className="alert alert-error">{error}</p>}
        <div className="form-grid">
          <label>
            Name
            <input value={form.name} onChange={set('name')} required />
          </label>
          <label>
            Category
            <select value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Price (Rs.)
            <input type="number" min="0" value={form.price} onChange={set('price')} required />
          </label>
          <label>
            Duration (min)
            <input type="number" min="10" step="5" value={form.duration} onChange={set('duration')} required />
          </label>
        </div>
        <label>
          Description
          <textarea rows="2" value={form.description} onChange={set('description')} />
        </label>
        <div className="row">
          <button className="btn btn-primary">{editingId ? 'Save changes' : 'Add service'}</button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={() => { setEditingId(null); setForm(emptyService); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Category</th>
              <th>Price</th>
              <th>Duration</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.category}</td>
                <td>Rs. {s.price.toLocaleString()}</td>
                <td>{s.duration} min</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => edit(s)}>
                    Edit
                  </button>
                  <button className="btn btn-ghost danger" onClick={() => remove(s._id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
