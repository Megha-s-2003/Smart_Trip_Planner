import React, { useState, useEffect } from 'react';
import { bookingAPI } from '../Services/api';
import { useAuth } from '../Context/AuthContext';

function BookingCard({ booking, onCancel }) {
  const isHotel     = booking.booking_type === 'hotel';
  const isCancelled = booking.status === 'cancelled';
  const [cancelling, setCancelling] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const cancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try { await onCancel(booking.id); }
    finally { setCancelling(false); }
  };

  const statusColor = { confirmed: 'var(--teal)',  cancelled: 'var(--rose)', pending: 'var(--gold)' };
  const statusBg    = { confirmed: 'var(--teal-l)', cancelled: 'var(--rose-l)', pending: 'var(--gold-l)' };

  // ── Resolve display name robustly ──────────────────────────────────────────
  const hotelName     = booking.hotel_detail?.name     || booking.hotel_name     || '—';
  const hotelAddr     = booking.hotel_detail?.address   || '—';
  const hotelCat      = booking.hotel_detail?.category  || '';
  const hotelRating   = booking.hotel_detail?.rating;
  const hotelPrice    = booking.hotel_detail?.price_per_night;

  const transOp       = booking.transport_detail?.operator        || booking.transport_operator  || '—';
  const transOrigin   = booking.transport_detail?.origin_city     || '—';
  const transDest     = booking.transport_detail?.destination_city || '—';
  const transDep      = booking.transport_detail?.departure_time  || '';
  const transDur      = booking.transport_detail?.duration_hours;
  const transType     = booking.transport_detail?.transport_type  || '';

  const typeIcon = { flight: '✈', train: '🚂', bus: '🚌' };
  const catColor = { budget: 'var(--teal)', mid: 'var(--gold)', luxury: 'var(--rose)' };

  return (
    <div
      className="card fade-in"
      style={{
        marginBottom: '1rem',
        opacity: isCancelled ? .6 : 1,
        border: `1px solid ${isCancelled ? 'var(--border)' : isHotel ? 'rgba(249,115,22,.2)' : 'rgba(13,148,136,.2)'}`,
        transition: 'all .2s',
      }}
    >
      {/* ── Coloured top strip ─────────────────────────────────────── */}
      <div style={{
        height: '4px',
        background: isCancelled
          ? 'var(--border)'
          : isHotel
            ? 'linear-gradient(90deg, var(--saffron), #fb923c)'
            : 'linear-gradient(90deg, var(--teal), #2dd4bf)',
        borderRadius: '20px 20px 0 0',
      }} />

      <div style={{ padding: '1.1rem 1.25rem' }}>
        {/* ── Header row ────────────────────────────────────────────── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '.65rem' }}>
          {/* Left: icon + name + badges */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '.65rem', flex: 1, minWidth: 0 }}>
            {/* Big icon */}
            <div style={{
              width: 44, height: 44, borderRadius: 'var(--radius)', flexShrink: 0,
              background: isHotel ? 'var(--saffron-l)' : 'var(--teal-l)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.4rem',
              border: `1px solid ${isHotel ? 'rgba(249,115,22,.2)' : 'rgba(13,148,136,.2)'}`,
            }}>
              {isHotel ? '🏨' : (typeIcon[transType] || '🚌')}
            </div>

            {/* Name + badges */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isHotel ? hotelName : transOp}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.35rem', alignItems: 'center' }}>
                {/* Status badge */}
                <span className="badge" style={{
                  background: statusBg[booking.status],
                  color: statusColor[booking.status],
                  textTransform: 'capitalize', fontSize: '.72rem',
                }}>
                  {booking.status === 'confirmed' ? '✓' : booking.status === 'cancelled' ? '✕' : '⏳'} {booking.status}
                </span>

                {/* Booking ref */}
                <span style={{
                  fontFamily: 'monospace', fontSize: '.72rem', fontWeight: 700,
                  background: 'var(--gold-l)', color: 'var(--gold)',
                  padding: '2px 8px', borderRadius: '100px', letterSpacing: '.04em',
                }}>
                  {booking.booking_ref}
                </span>

                {/* Category (hotel) or transport type */}
                {isHotel && hotelCat && (
                  <span style={{
                    fontSize: '.68rem', fontWeight: 600,
                    background: (catColor[hotelCat] || 'var(--muted)') + '20',
                    color: catColor[hotelCat] || 'var(--muted)',
                    padding: '2px 7px', borderRadius: '100px', textTransform: 'capitalize',
                  }}>
                    {hotelCat}
                  </span>
                )}
                {!isHotel && transType && (
                  <span className="badge badge-teal" style={{ fontSize: '.68rem', textTransform: 'capitalize' }}>
                    {typeIcon[transType]} {transType}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: amount + action */}
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontWeight: 800,
              fontSize: '1.25rem', color: 'var(--saffron)',
            }}>
              ₹{Number(booking.total_amount).toLocaleString()}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '.72rem', marginBottom: '.4rem' }}>total paid</div>
            {!isCancelled && (
              <button className="btn btn-danger btn-sm" onClick={cancel} disabled={cancelling}>
                {cancelling
                  ? <span className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} />
                  : 'Cancel'}
              </button>
            )}
          </div>
        </div>

        {/* ── Details grid ──────────────────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '.4rem .75rem',
          background: 'var(--surface)',
          borderRadius: 'var(--radius)',
          padding: '.65rem .85rem',
          marginBottom: '.6rem',
        }}>
          {isHotel ? (
            <>
              <Detail icon="📅" label="Check-in"  value={booking.check_in_date} />
              <Detail icon="📅" label="Check-out" value={booking.check_out_date} />
              <Detail icon="👥" label="Guests"    value={`${booking.num_guests} guest${booking.num_guests > 1 ? 's' : ''}`} />
              {hotelPrice && <Detail icon="💰" label="Rate" value={`₹${Number(hotelPrice).toLocaleString()}/night`} />}
              {hotelRating && <Detail icon="⭐" label="Rating" value={`${hotelRating}/5`} />}
              {hotelAddr && hotelAddr !== '—' && <Detail icon="📍" label="Address" value={hotelAddr} wide />}
            </>
          ) : (
            <>
              <Detail icon="🛫" label="From" value={transOrigin} />
              <Detail icon="🛬" label="To"   value={transDest} />
              <Detail icon="📅" label="Travel Date" value={booking.travel_date} />
              <Detail icon="👥" label="Passengers"  value={`${booking.num_guests}`} />
              {transDep && <Detail icon="🕐" label="Departure" value={transDep} />}
              {transDur && <Detail icon="⏱" label="Duration"  value={`${transDur}h`} />}
            </>
          )}
        </div>

        {/* ── Footer: booked by + date ───────────────────────────────── */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '.35rem',
        }}>
          <div style={{ fontSize: '.78rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '.3rem' }}>
            👤 Booked by
            <strong style={{ color: 'var(--ink)' }}>
              {booking.username || 'You'}
            </strong>
          </div>
          <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>
            🗓 {new Date(booking.created_at).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Small detail cell */
function Detail({ icon, label, value, wide }) {
  return (
    <div style={{ gridColumn: wide ? '1 / -1' : 'auto' }}>
      <div style={{ fontSize: '.68rem', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '.1rem' }}>
        {label}
      </div>
      <div style={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--ink)' }}>
        {icon} {value || '—'}
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────────────────── */
export default function BookingsPage() {
  const { user }    = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [toast, setToast]       = useState(null);

  const load = () => {
    setLoading(true);
    bookingAPI.list()
      .then(({ data }) => setBookings(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const cancel = async (id) => {
    await bookingAPI.cancel(id);
    load();
    setToast({ msg: 'Booking cancelled successfully.' });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = bookings.filter(b => {
    if (filter === 'hotel')     return b.booking_type === 'hotel';
    if (filter === 'transport') return b.booking_type === 'transport';
    if (filter === 'confirmed') return b.status === 'confirmed';
    if (filter === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  const stats = {
    total:     bookings.length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    spent:     bookings.filter(b => b.status === 'confirmed')
                       .reduce((s, b) => s + Number(b.total_amount), 0),
    hotels:    bookings.filter(b => b.booking_type === 'hotel').length,
    transport: bookings.filter(b => b.booking_type === 'transport').length,
  };

  const displayName = user?.first_name
    ? `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}`
    : user?.username || 'Traveller';

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem' }}>

      {/* ── Page header ───────────────────────────────────────────── */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, marginBottom: '.25rem' }}>
          📋 My <span style={{ color: 'var(--saffron)' }}>Bookings</span>
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '.9rem' }}>
          All trips and reservations for <strong style={{ color: 'var(--ink)' }}>{displayName}</strong>
        </p>
      </div>

      {/* ── Stats cards ───────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.75rem' }}>
        {[
          { label: 'Total',      value: stats.total,     icon: '📋', color: 'var(--ink)' },
          { label: 'Confirmed',  value: stats.confirmed,  icon: '✅', color: 'var(--teal)' },
          { label: 'Hotels',     value: stats.hotels,     icon: '🏨', color: 'var(--saffron)' },
          { label: 'Total Spent',value: `₹${stats.spent.toLocaleString()}`, icon: '💳', color: 'var(--rose)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '1rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '.25rem' }}>{s.icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.3rem', color: s.color }}>
              {s.value}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '.75rem', marginTop: '.15rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Filter buttons ────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {[
          ['all',       'All Bookings'],
          ['hotel',     '🏨 Hotels'],
          ['transport', '🚂 Transport'],
          ['confirmed', '✅ Confirmed'],
          ['cancelled', '❌ Cancelled'],
        ].map(([val, label]) => (
          <button
            key={val}
            className={`btn btn-sm ${filter === val ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(val)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Booking list ──────────────────────────────────────────── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '.5rem', color: 'var(--ink)' }}>
            No bookings found
          </div>
          <div style={{ fontSize: '.9rem' }}>
            {filter === 'all'
              ? 'Generate a trip plan and book hotels or transport to see them here.'
              : `No ${filter} bookings yet.`}
          </div>
        </div>
      ) : (
        filtered.map(b => (
          <BookingCard key={b.id} booking={b} onCancel={cancel} />
        ))
      )}

      {toast && <div className="toast success">{toast.msg}</div>}
    </div>
  );
}