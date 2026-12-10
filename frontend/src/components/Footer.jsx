import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/useAuth';
import './Footer.css';

export default function Footer() {
  const { openCart } = useCart();
  const { token } = useAuth();
  const [year] = useState(() => new Date().getFullYear());
  return <footer className="shop-footer">
    <div className="container shop-footer-main">
      <div className="shop-footer-brand"><Link to="/" aria-label="Cartify home"><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><span>cartify<span>.</span></span></Link><p>Discover a new way to shop the everyday. Thoughtful finds, simple ordering, and your favourites all in one place.</p><span className="shop-footer-payment"><span className="material-symbols-outlined" aria-hidden="true">payments</span>Cash on delivery available</span></div>
      <div className="shop-footer-column"><h2>Shop</h2><Link to="/products">All products</Link><Link to="/products?sort=newest">New arrivals</Link><Link to="/products?stock=available">In stock now</Link><button onClick={openCart}>Shopping bag</button></div>
      <div className="shop-footer-column"><h2>Your Cartify</h2><Link to="/about">About us</Link><Link to="/contact">Help & support</Link><Link to="/my-orders">My orders</Link><Link to="/wishlist">Saved favourites</Link></div>
      <div className="shop-footer-note"><h2>Your next favourite awaits.</h2><p>{token ? 'Keep your favourites close. Explore your wishlist and pick up where you left off.' : 'Create an account to save your favourites, check out easily, and follow your orders.'}</p><Link to={token ? '/wishlist' : '/register'}>{token ? 'Explore saved items' : 'Create your account'}</Link><small>Free delivery on orders from Rs. 15,000.</small></div>
    </div>
    <div className="container shop-footer-bottom"><p>© {year} Cartify. All rights reserved.</p><span><span className="material-symbols-outlined" aria-hidden="true">local_shipping</span>Good finds. Great everydays.</span></div>
  </footer>;
}

