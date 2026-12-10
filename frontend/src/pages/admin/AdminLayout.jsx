import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { AdminIcon } from './AdminUI';
import './Admin.css';

const links = [
  { to: '/admin', label: 'Overview', icon: 'dashboard', end: true },
  { to: '/admin/orders', label: 'Orders', icon: 'orders' },
  { to: '/admin/products', label: 'Products', icon: 'box' },
  { to: '/admin/categories', label: 'Categories', icon: 'grid' },
  { to: '/admin/users', label: 'Customers', icon: 'users' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const sidebarRef = useRef(null);
  const menuRef = useRef(null);
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPage = links.find((link) => link.to === location.pathname)?.label || 'Overview';

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const resize = () => { setMobile(media.matches); setSidebarOpen(false); };
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, []);

  useEffect(() => {
    if (!sidebarOpen || !mobile) return undefined;
    const previousOverflow = document.body.style.overflow;
    const menuButton = menuRef.current;
    document.body.style.overflow = 'hidden';
    sidebarRef.current?.querySelector('button, a')?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); setSidebarOpen(false); }
      if (event.key !== 'Tab') return;
      const controls = sidebarRef.current?.querySelectorAll('a[href], button:not(:disabled)');
      const first = controls?.[0];
      const last = controls?.[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      menuButton?.focus();
    };
  }, [sidebarOpen, mobile]);

  const signOut = () => { logout(); navigate('/admin/login', { replace: true }); };

  return <div className="admin-workspace">
    {sidebarOpen && <button className="aw-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
    <aside ref={sidebarRef} id="admin-navigation" className={`aw-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Admin navigation" role={mobile ? 'dialog' : undefined} aria-modal={mobile && sidebarOpen ? true : undefined} inert={mobile && !sidebarOpen}>
      <button type="button" className="aw-mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><AdminIcon name="close" /></button>
      <NavLink to="/admin" className="aw-brand" onClick={() => setSidebarOpen(false)}><span className="aw-brand-mark"><AdminIcon name="bag" /></span><span>Cartify<span className="aw-brand-dot">.</span><small>ADMIN CONSOLE</small></span></NavLink>
      <div className="aw-store"><span className="aw-store-icon"><AdminIcon name="store" /></span><div><strong>Cartify store</strong><small>Store management</small></div><span className="aw-store-badge">Admin</span></div>
      <p className="aw-nav-label">WORKSPACE</p>
      <nav className="aw-nav">{links.map((link) => <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `aw-nav-link ${isActive ? 'is-active' : ''}`}><AdminIcon name={link.icon} />{link.label}</NavLink>)}</nav>
      <div className="aw-sidebar-bottom"><div className="aw-workspace-note"><AdminIcon name="shield" /><div><strong>Your store, in one place</strong><p>Manage your catalogue, orders and customers.</p></div></div><div className="aw-user"><span className="aw-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span><div><strong>{user?.name || 'Administrator'}</strong><small>Administrator</small></div><button type="button" className="aw-signout" onClick={signOut} aria-label="Sign out" title="Sign out"><AdminIcon name="logout" /></button></div></div>
    </aside>
    <div className="aw-main" inert={mobile && sidebarOpen}><header className="aw-topbar"><button ref={menuRef} className="aw-mobile-menu" type="button" onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle navigation" aria-expanded={sidebarOpen} aria-controls="admin-navigation"><AdminIcon name="menu" /></button><div className="aw-breadcrumb">Workspace <span>/</span> <strong>{currentPage}</strong></div><div className="aw-topbar-right"><span className="aw-admin-label"><AdminIcon name="shield" /> Admin access</span><span className="aw-avatar aw-avatar-small" title={user?.name || 'Administrator'}>{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span></div></header><main className="aw-content" id="admin-content"><Outlet /></main><footer className="aw-footer"><span>Cartify Admin</span><span>Built for better store management.</span></footer></div>
  </div>;
}

