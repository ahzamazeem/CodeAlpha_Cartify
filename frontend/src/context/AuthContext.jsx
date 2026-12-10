import { useCallback, useEffect, useState } from 'react';
import { loginUser, registerUser } from '../services/auth';
import api from '../services/api';
import { AuthContext } from './authStore';
function storedUser() { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } }
export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(storedUser);
  const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem('token')));
  const logout = useCallback(() => {
    ['token', 'role', 'user'].forEach(key => localStorage.removeItem(key));
    setToken(null); setUser(null); setInitializing(false);
  }, []);
  const updateUser = useCallback(profile => {
    setUser(profile); localStorage.setItem('user', JSON.stringify(profile)); localStorage.setItem('role', profile.role);
  }, []);
  useEffect(() => {
    let active = true;
    if (!token) { setInitializing(false); return; }
    api.get('/auth/me').then(({ data }) => {
      if (!active) return;
      setUser(data); localStorage.setItem('user', JSON.stringify(data)); localStorage.setItem('role', data.role);
    }).catch(error => { if (active && error.response?.status === 401) logout(); })
      .finally(() => { if (active) setInitializing(false); });
    return () => { active = false; };
  }, [token, logout]);
  useEffect(() => {
    const sync = event => {
      if (event.storageArea !== localStorage || (event.key !== null && !['token', 'role', 'user'].includes(event.key))) return;
      const nextToken = localStorage.getItem('token');
      if (nextToken !== token) setInitializing(Boolean(nextToken));
      setToken(nextToken); setUser(storedUser());
    };
    window.addEventListener('cartify-session-expired', logout); window.addEventListener('storage', sync);
    return () => { window.removeEventListener('cartify-session-expired', logout); window.removeEventListener('storage', sync); };
  }, [logout, token]);
  const login = async (credentials, requiredRole) => {
    const data = await loginUser(credentials);
    if (requiredRole && data.role !== requiredRole) throw new Error('This account does not have administrator access. Please use the customer sign-in page.');
    const profile = { _id: data._id, name: data.name, email: data.email, role: data.role, profileImage: data.profileImage || '' };
    localStorage.setItem('token', data.token); localStorage.setItem('role', data.role); localStorage.setItem('user', JSON.stringify(profile));
    setUser(profile); setToken(data.token); return data;
  };
  return <AuthContext.Provider value={{ token, user, role: user?.role, initializing, login, register: registerUser, logout, updateUser }}>{children}</AuthContext.Provider>;
}
