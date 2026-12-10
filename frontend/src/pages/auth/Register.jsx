import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import './Auth.css';
import './AuthTheme.css';
export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register, token, role } = useAuth();
  const navigate = useNavigate();
  if (token) return <Navigate to={role === 'admin' ? '/admin' : '/'} replace />;
  const submit = async event => {
    event.preventDefault(); setError(''); setBusy(true);
    try { await register(form); navigate('/login', { replace: true, state: { message: 'Your account is ready. Sign in to start shopping.' } }); }
    catch (err) { setError(err.response?.data?.message || 'Could not create your account. Please try again.'); }
    finally { setBusy(false); }
  };
  return <main className="auth-page"><div className="auth-split"><aside className="auth-story"><div className="auth-visual-content"><span className="auth-visual-icon material-symbols-outlined" aria-hidden="true">shopping_bag</span><h2>Make It Yours</h2><p>Create your account to save your favourites, check out easily and follow every delivery.</p><div className="auth-badges"><span>Discover</span><span>Save</span><span>Shop</span></div></div></aside><section className="auth-form-panel"><h1>Create an Account</h1><p className="auth-description">Your next favourite starts here.</p>{error && <div className="alert alert-danger" role="alert">{error}</div>}<form onSubmit={submit}><label htmlFor="register-name">Full name</label><input id="register-name" className="form-control" autoComplete="name" required maxLength={100} placeholder="Your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /><label htmlFor="register-email">Email address</label><input id="register-email" className="form-control" type="email" autoComplete="email" required placeholder="name@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /><label htmlFor="register-password">Password</label><input id="register-password" className="form-control" type="password" autoComplete="new-password" minLength={9} required placeholder="Create a strong password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} aria-describedby="password-help" /><small id="password-help">Use 9+ characters, uppercase, lowercase, a number and a symbol (@ $ ! % * ? &).</small><button className="auth-submit" disabled={busy}>{busy ? 'Creating account…' : 'Create Account'}</button></form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></section></div></main>;
}
