import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/useAuth';
import './Checkout.css';
const money = value => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;
export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, subtotal, itemCount, refreshCart, openCart, loading, error: cartError } = useCart();
  const [address, setAddress] = useState({ street: '', city: '', postalCode: '', phone: '' });
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  useEffect(() => { refreshCart().catch(() => {}).finally(() => setLoaded(true)); }, [refreshCart]);
  const shipping = subtotal >= 15000 || !items.length ? 0 : 500;
  const unavailable = items.some(item => !item.product || item.quantity > Number(item.product.stock));
  const change = event => setAddress(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async event => {
    event.preventDefault();
    if (submitting.current || !items.length || unavailable) return;
    submitting.current = true; setBusy(true); setError('');
    try {
      const latest = await refreshCart();
      const fingerprint = rows => JSON.stringify(rows.map(item => [item.product?._id, item.quantity, item.product?.price, item.product?.stock]));
      if (fingerprint(latest.items || []) !== fingerprint(items)) { setError('Your bag has changed. Please review the updated items and total before placing your order.'); return; }
      const { data } = await api.post('/orders', { orderItems: items.map(item => ({ product: item.product._id, quantity: item.quantity })), shippingAddress: Object.fromEntries(Object.entries(address).map(([key,value]) => [key,value.trim()])), paymentMethod: 'COD' });
      await refreshCart().catch(() => {});
      navigate('/my-orders', { replace: true, state: { message: 'Thank you! Your order has been placed. ' + (data.cartWarning || 'You will pay when your delivery arrives.') } });
    } catch (err) { setError(err.response?.data?.message || 'We could not place your order. Please try again.'); }
    finally { submitting.current = false; setBusy(false); }
  };
  return <main className="checkout-page"><div className="checkout-container">
    <nav className="checkout-breadcrumb" aria-label="Breadcrumb"><Link to="/products">Shop</Link><span>/</span><button onClick={openCart} disabled={busy}>Shopping cart</button><span>/</span><strong>Checkout</strong></nav>
    <header className="checkout-heading"><h1>Checkout</h1><span className="checkout-secure"><span className="material-symbols-outlined" aria-hidden="true">lock</span>Pay on delivery</span></header>
    {(error || cartError) && <div className="alert alert-danger" role="alert">{error || cartError}{cartError && <button className="btn btn-link" onClick={() => refreshCart().catch(() => {})}>Retry</button>}</div>}
    {!loaded ? <div className="checkout-loading" role="status">Preparing your checkout…</div> : !items.length ? <section className="checkout-empty"><span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span><h2>Your cart is empty</h2><p>Add your favourite products before checking out.</p><Link className="btn btn-primary" to="/products">Explore products</Link></section>
    : <><nav className="checkout-stepper" aria-label="Checkout sections"><a className="checkout-step is-active" href="#checkout-shipping"><span>1</span>Shipping</a><a className="checkout-step" href="#checkout-payment"><span>2</span>Payment</a><a className="checkout-step" href="#checkout-review"><span>3</span>Review</a></nav>
    <form onSubmit={submit} className="checkout-grid">
      <section className="checkout-fields" id="checkout-shipping"><h2>Shipping Address</h2><fieldset disabled={busy} className="checkout-address-grid"><label className="checkout-wide" htmlFor="checkout-name">Full name<input id="checkout-name" autoComplete="name" readOnly value={user?.name || ''} /></label><label className="checkout-wide" htmlFor="checkout-email">Email address<input id="checkout-email" autoComplete="email" readOnly value={user?.email || ''} /></label><label className="checkout-wide" htmlFor="checkout-street">Street address<input id="checkout-street" name="street" autoComplete="street-address" placeholder="House, street and area" required maxLength={250} value={address.street} onChange={change} /></label><label htmlFor="checkout-city">City<input id="checkout-city" name="city" autoComplete="address-level2" placeholder="Your city" required maxLength={80} value={address.city} onChange={change} /></label><label htmlFor="checkout-postal">Postal code<input id="checkout-postal" name="postalCode" autoComplete="postal-code" placeholder="Postal code" required maxLength={20} value={address.postalCode} onChange={change} /></label><label className="checkout-wide" htmlFor="checkout-phone">Phone number<input id="checkout-phone" type="tel" name="phone" autoComplete="tel" placeholder="03xx xxxxxxx" minLength={7} maxLength={20} required value={address.phone} onChange={change} /><small>Used for delivery updates and finding your address.</small></label></fieldset></section>
      <div className="checkout-review-column"><section className="checkout-payment" id="checkout-payment"><h2>Payment Method</h2><label className="checkout-cod"><input type="radio" name="payment" checked readOnly /><span className="material-symbols-outlined" aria-hidden="true">payments</span><div><strong>Cash on delivery</strong><span>Pay when your order arrives.</span></div></label><p className="checkout-payment-note">No online payment required. Please have your order total ready at delivery.</p></section>
      <aside className="checkout-summary" id="checkout-review"><div className="checkout-summary-title"><h2>Order Summary</h2><span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div><div className="checkout-summary-items">{items.map(item => <div className="checkout-summary-item" key={item.product?._id || item._id}>{item.product?.images?.[0] && <img src={item.product.images[0]} alt={item.product.name} />}<div><strong>{item.product?.name || 'Product unavailable'}</strong><small>Qty: {item.quantity}</small></div><b>{money(Number(item.product?.price || 0) * item.quantity)}</b></div>)}</div><button className="checkout-edit-bag" type="button" onClick={openCart} disabled={busy}>Edit shopping cart</button><dl className="checkout-costs"><div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div><dt>Shipping</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div><div className="checkout-total"><dt>Total</dt><dd>{money(subtotal + shipping)}</dd></div></dl>{unavailable && <p className="text-danger">Please review unavailable items in your cart.</p>}</aside></div>
      <div className="checkout-actions"><button type="button" className="checkout-back" onClick={openCart} disabled={busy}>Back to Cart</button><button className="checkout-submit" disabled={busy || loading || unavailable}>{busy ? 'Placing your order…' : 'Complete Purchase (' + money(subtotal + shipping) + ')'}</button></div>
    </form></>}
  </div></main>;
}
