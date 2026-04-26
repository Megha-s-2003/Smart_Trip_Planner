import React, { useState } from 'react';
import { useAuth } from '../Context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', first_name: '', last_name: '', password: '', password2: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ username: form.username, password: form.password });
      } else {
        await register(form);
      }
    } catch (err) {
      const d = err.response?.data;
      setError(d ? Object.values(d).flat().join(' ') : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
    }}>
      {/* Hero side */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', padding: '3rem',
        color: '#fff',
      }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🪷</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 800, lineHeight: 1.1, textAlign: 'center' }}>
          Smart Trip<br /><span style={{ color: 'var(--saffron)' }}>Planner</span>
        </h1>
        <p style={{ marginTop: '1.25rem', color: 'rgba(255,255,255,.65)', maxWidth: '340px', textAlign: 'center', lineHeight: 1.7 }}>
          Plan your perfect Indian journey — from the Himalayas to the backwaters, all in one place.
        </p>
        <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {['🗺 Interactive maps for hotels & sights', '🚂 Bus, Train & Flight booking', '💰 Smart budget calculator'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', color: 'rgba(255,255,255,.8)', fontSize: '.9rem' }}>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Form side */}
      <div style={{
        width: '440px', background: 'var(--white)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: '2.5rem',
      }}>
        <div style={{ width: '100%' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: '.35rem' }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '.9rem', marginBottom: '1.75rem' }}>
            {mode === 'login' ? 'Sign in to plan your next trip.' : 'Start planning your India trip today.'}
          </p>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {mode === 'register' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input className="form-control" value={form.first_name} onChange={e => set('first_name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input className="form-control" value={form.last_name} onChange={e => set('last_name', e.target.value)} />
                </div>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-control" value={form.username} onChange={e => set('username', e.target.value)} required autoComplete="username" />
            </div>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-control" type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" value={form.password} onChange={e => set('password', e.target.value)} required autoComplete="current-password" />
            </div>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input className="form-control" type="password" value={form.password2} onChange={e => set('password2', e.target.value)} required />
              </div>
            )}
            {error && (
              <div style={{ background: 'var(--rose-l)', border: '1px solid var(--rose)', color: 'var(--rose)', padding: '.75rem 1rem', borderRadius: 'var(--radius)', fontSize: '.88rem' }}>
                {error}
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: '.5rem' }}>
              {loading ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : null}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--muted)', fontSize: '.9rem' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--saffron)', fontWeight: 600, cursor: 'pointer', fontSize: '.9rem' }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}