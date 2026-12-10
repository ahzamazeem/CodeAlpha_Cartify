import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { token, user, logout } = useAuth();
  const { openCart, itemCount } = useCart();
  const profileRef = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const outside = event => { if (!profileRef.current?.contains(event.target)) setProfileOpen(false); };
    const escape = event => { if (event.key === 'Escape') { setMenuOpen(false); setProfileOpen(false); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  const closeMenus = () => { setMenuOpen(false); setProfileOpen(false); };
  return <header className="store-header">
    <div className="store-nav container">
      <Link className="store-logo" to="/" onClick={closeMenus} aria-label="Cartify home"><span className="store-logo-mark"><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span></span><span>cartify<span className="store-logo-dot">.</span></span></Link>
      <nav className={`store-links store-top-links ${menuOpen ? 'is-open' : ''}`} id="store-links" aria-label="Main navigation"><NavLink to="/" end onClick={closeMenus}>Home</NavLink><NavLink to="/products" onClick={closeMenus}>Products</NavLink><NavLink to="/about" onClick={closeMenus}>About</NavLink><NavLink to="/contact" onClick={closeMenus}>Contact</NavLink></nav>
      <div className="store-actions">
        <div className="store-account" ref={profileRef}>{token ? <><button className="store-account-button" aria-expanded={profileOpen} aria-label="Account menu" aria-controls="store-account-menu" onClick={() => setProfileOpen(value => !value)}><span className="material-symbols-outlined" aria-hidden="true">person</span><span>My account</span></button>{profileOpen && <div className="store-account-menu" id="store-account-menu"><strong>{user?.name}</strong><small>{user?.email}</small><Link to="/profile" onClick={closeMenus}>My account</Link><Link to="/my-orders" onClick={closeMenus}>My orders</Link><Link to="/wishlist" onClick={closeMenus}>Saved favourites</Link><button onClick={() => { logout(); closeMenus(); navigate('/'); }}>Sign out</button></div>}</> : <Link className="store-account-button" to="/login" aria-label="Sign in" onClick={closeMenus}><span className="material-symbols-outlined" aria-hidden="true">person</span><span>Sign in</span></Link>}</div>
        <Link to="/wishlist" className="icon-button" aria-label="Wishlist" onClick={closeMenus}><span className="material-symbols-outlined" aria-hidden="true">favorite</span></Link>
        <button className="icon-button store-bag-button" aria-label={`Open shopping bag, ${itemCount} items`} onClick={() => { closeMenus(); openCart(); }}><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><b className="store-bag-count">{itemCount}</b></button>
        <button className="icon-button store-menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="store-links" onClick={() => setMenuOpen(value => !value)}><span className="material-symbols-outlined" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span></button>
      </div>
    </div>
  </header>;
}
