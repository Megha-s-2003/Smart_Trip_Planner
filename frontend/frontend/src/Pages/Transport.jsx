import React, { useState, useEffect } from 'react';
import { transportAPI, bookingAPI } from '../Services/api';
import PaymentPage from '../Pages/PaymentPage';

/* ─────────────────────────────────────────────────────────
   TRANSPORT CARD
───────────────────────────────────────────────────────── */
function TransportCard({ t, onBook }) {
  const TYPE_META = {
    flight: { icon: '✈', color: '#3b82f6', bg: '#eff6ff', label: 'Flight' },
    train:  { icon: '🚂', color: '#16a34a', bg: '#f0fdf4', label: 'Train'  },
    bus:    { icon: '🚌', color: '#d97706', bg: '#fffbeb', label: 'Bus'    },
  };
  const meta = TYPE_META[t.transport_type] || TYPE_META.bus;

  const [creating, setCreating]     = useState(false);
  const [booked,   setBooked]       = useState(false);
  const [bookingId, setBookingId]   = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showForm, setShowForm]     = useState(false);
  const [date,  setDate]  = useState(new Date().toISOString().split('T')[0]);
  const [pax,   setPax]   = useState(1);

  const handleBook = async () => {
    setCreating(true);
    try {
      const { data } = await bookingAPI.create({
        booking_type: 'transport',
        transport_id: t.id,
        travel_date: date,
        num_guests: pax,
      });
      setBookingId(data.id);
      setShowForm(false);
      setShowPayment(true);
    } catch {
      alert('Could not create booking. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="card fade-in" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          {/* Type icon */}
          <div style={{ width: 50, height: 50, borderRadius: 'var(--radius)', flexShrink: 0, background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', border: `1px solid ${meta.color}30` }}>
            {meta.icon}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap', marginBottom: '.25rem' }}>
              <strong style={{ fontSize: '.95rem' }}>{t.operator}</strong>
              <span className="badge" style={{ background: meta.bg, color: meta.color, fontSize: '.72rem', textTransform: 'capitalize' }}>
                {meta.icon} {meta.label}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '.4rem', fontSize: '.9rem' }}>
              <strong>{t.origin_city}</strong>
              <span style={{ color: 'var(--muted)' }}>→</span>
              <strong>{t.destination_city}</strong>
            </div>
            <div style={{ display: 'flex', gap: '1.25rem', fontSize: '.82rem', color: 'var(--muted)', flexWrap: 'wrap' }}>
              <span>🕐 {t.departure_time}</span>
              <span>⏱ {t.duration_hours}h</span>
              <span>💺 {t.available_seats} seats</span>
            </div>
          </div>

          {/* Price + action */}
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', color: 'var(--saffron)' }}>
              ₹{Number(t.price).toLocaleString()}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '.75rem', marginBottom: '.5rem' }}>per person</div>
            {!booked ? (
              <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}>
                {showForm ? 'Close' : 'Book →'}
              </button>
            ) : (
              <span className="badge badge-teal">✓ Booked</span>
            )}
          </div>
        </div>

        {/* Inline booking form */}
        {showForm && !booked && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
              <label className="form-label">Travel Date</label>
              <input className="form-control" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="form-group" style={{ width: 100 }}>
              <label className="form-label">Passengers</label>
              <input className="form-control" type="number" min={1} max={20} value={pax} onChange={e => setPax(+e.target.value)} />
            </div>
            <div style={{ paddingBottom: '.1rem' }}>
              <div style={{ color: 'var(--muted)', fontSize: '.8rem', marginBottom: '.25rem' }}>
                Total: <strong style={{ color: 'var(--saffron)' }}>₹{(Number(t.price) * pax).toLocaleString()}</strong>
              </div>
              <button className="btn btn-teal btn-sm" onClick={handleBook} disabled={creating}>
                {creating
                  ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                  : '💳 Book & Pay'}
              </button>
            </div>
          </div>
        )}
      </div>

      {showPayment && bookingId && (
        <PaymentPage
          bookingId={bookingId}
          onClose={() => setShowPayment(false)}
          onPaymentComplete={(data) => {
            setShowPayment(false);
            if (data.success) {
              setBooked(true);
              onBook?.('Transport booked & paid! ✓');
            } else {
              onBook?.('Payment failed. Try again.', true);
            }
          }}
        />
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN TRANSPORT PAGE
───────────────────────────────────────────────────────── */
export default function TransportPage({ preFill }) {
  const [form, setForm]       = useState({ origin: '', destination: '', type: '' });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [toast, setToast]     = useState(null);

  // Apply preFill when navigated from PlannerPage
  useEffect(() => {
    if (preFill?.destination) {
      setForm(f => ({ ...f, destination: preFill.destination }));
      // Auto-search if destination is pre-filled
      handleSearch({ destination: preFill.destination, origin: '', type: '' });
    }
    // eslint-disable-next-line
  }, [preFill]);

  const handleSearch = async (overrideForm) => {
    const q = overrideForm || form;
    setLoading(true);
    try {
      const { data } = await transportAPI.search({
        origin:      q.origin,
        destination: q.destination,
        type:        q.type,
      });
      setResults(data);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 3500);
  };

  const POPULAR = [
    ['Delhi',      'Jaipur'],
    ['Delhi',      'Agra'],
    ['Mumbai',     'Goa'],
    ['Delhi',      'Manali'],
    ['Kochi',      'Kerala Backwaters'],
    ['Bangalore',  'Goa'],
  ];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ fontSize: '2rem' }}>🚂 Find <span>Transport</span></h1>
        <p style={{ color: 'var(--muted)' }}>Search buses, trains, and flights across India — then book and pay instantly.</p>
      </div>

      {/* Search form */}
      <form
        onSubmit={e => { e.preventDefault(); handleSearch(); }}
        className="card"
        style={{ padding: '1.5rem', marginBottom: '1.5rem' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 160px auto', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group">
            <label className="form-label">From City</label>
            <input className="form-control" placeholder="e.g. Delhi, Mumbai…"
              value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">To City / Destination</label>
            <input className="form-control" placeholder="e.g. Goa, Jaipur…"
              value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="">All types</option>
              <option value="bus">🚌 Bus</option>
              <option value="train">🚂 Train</option>
              <option value="flight">✈ Flight</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : '🔍 Search'}
          </button>
        </div>
      </form>

      {/* Popular routes */}
      {!searched && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '.85rem', color: 'var(--muted)', marginBottom: '.75rem', fontWeight: 600 }}>
            ⚡ Popular Routes:
          </div>
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            {POPULAR.map(([o, d]) => (
              <button key={o + d} className="btn btn-ghost btn-sm"
                onClick={() => {
                  const newForm = { ...form, origin: o, destination: d };
                  setForm(newForm);
                  handleSearch(newForm);
                }}>
                {o} → {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pre-fill notice */}
      {preFill?.destination && !searched && (
        <div style={{ background: 'var(--saffron-l)', border: '1px solid rgba(249,115,22,.25)', borderRadius: 'var(--radius)', padding: '.75rem 1rem', marginBottom: '1rem', fontSize: '.85rem', color: 'var(--saffron)', fontWeight: 600 }}>
          ✈ Searching transport to <strong>{preFill.destination}</strong> from your trip plan…
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
          <p style={{ color: 'var(--muted)', marginTop: '1rem' }}>Searching routes…</p>
        </div>
      )}

      {/* Results */}
      {!loading && searched && (
        <>
          <div style={{ marginBottom: '1rem', color: 'var(--muted)', fontSize: '.88rem' }}>
            Found <strong>{results.length}</strong> option{results.length !== 1 ? 's' : ''}
            {form.origin      && ` from ${form.origin}`}
            {form.destination && ` to ${form.destination}`}
          </div>

          {results.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔍</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '.5rem' }}>
                No transport found
              </div>
              <div style={{ fontSize: '.9rem' }}>Try different cities or leave origin blank to see all routes to the destination.</div>
            </div>
          ) : (
            results.map(t => (
              <TransportCard key={t.id} t={t} onBook={(msg, err) => showToast(msg, err)} />
            ))
          )}
        </>
      )}

      {/* No-search state */}
      {!loading && !searched && (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '.5rem', color: 'var(--ink)' }}>
            Search for your route
          </div>
          <div style={{ fontSize: '.9rem' }}>Enter your origin and destination cities above, or pick a popular route.</div>
        </div>
      )}

      {toast && <div className={`toast${toast.err ? ' error' : ' success'}`}>{toast.msg}</div>}
    </div>
  );
}