import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import './Auth.css';
import './AuthTheme.css';
export default function Login({ adminPortal = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, token, role, initializing } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  if (initializing) return <div className="session-loading">Loading your account…</div>;
  if (token) return <Navigate to={role === 'admin' ? '/admin' : '/'} replace />;
  const submit = async event => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const user = await login({ email, password }, adminPortal ? 'admin' : undefined);
      const from = location.state?.from;
      const next = from?.pathname?.startsWith('/') && !from.pathname.startsWith('/admin') && !['/login','/register'].includes(from.pathname) ? from.pathname + (from.search || '') : '/';
      navigate(user.role === 'admin' ? '/admin' : next, { replace: true });
    } catch (err) { setError(err.response?.data?.message || err.message || 'Could not sign in. Please try again.'); }
    finally { setBusy(false); }
  };
  return <main className={`auth-page ${adminPortal ? 'auth-admin' : ''}`}><div className="auth-split">
    <aside className="auth-story"><div className="auth-visual-content"><span className="auth-visual-icon material-symbols-outlined" aria-hidden="true">{adminPortal ? 'admin_panel_settings' : 'shopping_bag'}</span><h2>{adminPortal ? 'Your Store, Connected' : 'Welcome Back'}</h2><p>{adminPortal ? 'Manage your products, orders and customers from your dedicated workspace.' : 'Discover your next favourite. Save your finds, manage your orders and shop with ease.'}</p><div className="auth-badges"><span>{adminPortal ? 'Products' : 'Discover'}</span><span>{adminPortal ? 'Orders' : 'Save'}</span><span>{adminPortal ? 'Customers' : 'Shop'}</span></div></div></aside>
    <section className="auth-form-panel"><h1>{adminPortal ? 'Admin Sign In' : 'Sign In'}</h1><p className="auth-description">{adminPortal ? 'Use your administrator account to continue.' : 'Enter your details below to access your account.'}</p>
      {location.state?.message && <div className="alert alert-success" role="status">{location.state.message}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form onSubmit={submit}><label htmlFor="login-email">Email address</label><input id="login-email" className="form-control" type="email" autoComplete="username" placeholder="name@example.com" required value={email} onChange={e => setEmail(e.target.value)} /><label htmlFor="login-password">Password</label><div className="auth-password"><input id="login-password" className="form-control" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={e => setPassword(e.target.value)} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}><span className="material-symbols-outlined" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span></button></div><button className="auth-submit" disabled={busy}>{busy ? 'Signing in…' : adminPortal ? 'Open admin workspace' : 'Sign In'}</button></form>
      {!adminPortal && <p className="auth-switch">Don't have an account? <Link to="/register">Sign up</Link></p>}
      <div className="auth-security"><span className="material-symbols-outlined" aria-hidden="true">lock</span>{adminPortal ? 'Administrator access only' : 'Your favourites, orders and account in one place.'}</div>
    </section>
  </div></main>;
}
