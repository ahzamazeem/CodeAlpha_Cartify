import { useEffect, useRef, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';

const initialForm = { name: '', email: '', currentPassword: '', password: '', confirmPassword: '' };

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    setForm(current => ({ ...current, name: user?.name || '', email: user?.email || '' }));
    setPreview(user?.profileImage || '');
  }, [user]);

  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);

  const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const choosePhoto = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Profile picture must be smaller than 5MB.'); return; }
    setPhoto(file); setPreview(URL.createObjectURL(file)); setError(''); setMessage('');
  };
  const submit = async event => {
    event.preventDefault(); setError(''); setMessage('');
    if (form.password && form.password !== form.confirmPassword) { setError('New passwords do not match.'); return; }
    setBusy(true);
    try {
      const data = new FormData();
      data.append('name', form.name.trim()); data.append('email', form.email.trim());
      if (form.currentPassword) data.append('currentPassword', form.currentPassword);
      if (form.password) data.append('password', form.password);
      if (photo) data.append('profileImage', photo);
      const response = await api.put('/users/me', data);
      updateUser(response.data);
      setPhoto(null); setForm(current => ({ ...current, currentPassword: '', password: '', confirmPassword: '' }));
      setMessage('Profile updated successfully.');
    } catch (err) { setError(err.response?.data?.message || 'Could not update your profile. Please try again.'); }
    finally { setBusy(false); }
  };

  return <main className="profile-edit-page"><section className="profile-edit-card">
    <h1>Profile</h1>
    <form onSubmit={submit}>
      <div className="profile-photo-control"><div className="profile-photo-preview">{preview ? <img src={preview} alt="Profile preview" /> : <span>{user?.name?.charAt(0)?.toUpperCase() || 'C'}</span>}</div><div><label>Profile picture</label><button type="button" className="profile-photo-button" onClick={() => fileInput.current?.click()} disabled={busy}>Change picture</button><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} hidden /></div></div>
      <div className="profile-field-grid"><label>Full name<input name="name" autoComplete="name" required maxLength={100} value={form.name} onChange={change} disabled={busy} /></label><label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={change} disabled={busy} /></label></div>
      <fieldset className="profile-password-fields" disabled={busy}><legend>Password</legend><label>Current password<input name="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={change} /></label><label>New password<input name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} /></label><label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={change} /></label></fieldset>
      {error && <p className="profile-form-message is-error" role="alert">{error}</p>}{message && <p className="profile-form-message" role="status">{message}</p>}
      <button className="profile-save-button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
    </form>
  </section></main>;
}
