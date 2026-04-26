import React, { useState } from 'react';
import { AuthProvider, useAuth } from './Context/AuthContext';
import AuthPage    from './Pages/AuthPage';
import HomePage    from './Pages/HomePage';
import Planner from './Pages/Planner';
import BookingsPage from './Pages/BookingsPage';
import Transport from './Pages/Transport';
import './index.css';

function NavBar({ activePage, setPage }) {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'home',      label: '🗺 Explore' },
    { id: 'planner',   label: '✈ Plan Trip' },
    { id: 'transport', label: '🚂 Transport' },
    { id: 'bookings',  label: '📋 Bookings' },
  ];

  return (
    <nav style={{
      background: 'var(--ink)', color: '#fff', padding: '0 1.5rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '64px', position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '0 2px 12px rgba(0,0,0,.3)',
    }}>
      {/* Logo */}
      <div onClick={() => setPage('home')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
        <span style={{ fontSize: '1.6rem' }}>🪷</span>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.15rem' }}>
          Smart Trip <span style={{ color: 'var(--saffron)' }}>India</span>
        </span>
      </div>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: '.25rem', alignItems: 'center' }}>
        {navItems.map(n => (
          <button key={n.id} onClick={() => setPage(n.id)} style={{
            background: activePage === n.id ? 'rgba(249,115,22,.18)' : 'transparent',
            border: 'none',
            color: activePage === n.id ? 'var(--saffron)' : 'rgba(255,255,255,.75)',
            padding: '.45rem 1rem', borderRadius: '8px',
            fontSize: '.88rem', fontWeight: 500, cursor: 'pointer', transition: 'all .2s',
          }}>
            {n.label}
          </button>
        ))}
        <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,.15)', margin: '0 .5rem' }} />
        <span style={{ fontSize: '.85rem', color: 'rgba(255,255,255,.7)' }}>
          Hi, <span style={{ color: 'var(--saffron)', fontWeight: 600 }}>{user?.first_name || user?.username}</span>
        </span>
        <button onClick={logout} className="btn btn-ghost btn-sm"
          style={{ color: 'rgba(255,255,255,.7)', borderColor: 'rgba(255,255,255,.2)' }}>
          Logout
        </button>
      </div>
    </nav>
  );
}

function App() {
  const { user, loading } = useAuth();
  const [page,           setPage]           = useState('home');
  // Shared state so PlannerPage can pre-fill TransportPage
  const [transportPreFill, setTransportPreFill] = useState(null);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" style={{ width: 48, height: 48 }} />
    </div>
  );

  if (!user) return <AuthPage />;

  // When user clicks "Book Transport" from PlannerPage,
  // we store the destination city and navigate to transport page.
  const goToTransport = (destinationCity) => {
    setTransportPreFill({ destination: destinationCity });
    setPage('transport');
  };

  const pages = {
    home:      <HomePage setPage={setPage} />,
    planner:   <Planner setPage={setPage} goToTransport={goToTransport} />,
    transport: <Transport preFill={transportPreFill} />,
    bookings:  <BookingsPage />,
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface)' }}>
      <NavBar activePage={page} setPage={setPage} />
      <main>{pages[page] || pages.home}</main>
    </div>
  );
}

export default function Root() {
  return <AuthProvider><App /></AuthProvider>;
}