import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/useAuth';
import './CartDrawer.css';
const money = value => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;
export default function CartDrawer() {
  const dialog = useRef(null);
  const { token } = useAuth();
  const location = useLocation();
  const { isOpen, closeCart, items, itemCount, subtotal, loading, busy, error, refreshCart, updateQuantity, removeItem } = useCart();
  useEffect(() => {
    const element = dialog.current;
    if (isOpen && !element.open) element.showModal();
    if (!isOpen && element.open) element.close();
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);
  const shipping = subtotal >= 15000 || !items.length ? 0 : 500;
  const unavailable = items.some(item => !item.product || item.quantity > Number(item.product.stock));
  const dismissBackdrop = event => {
    if (event.target !== dialog.current) return;
    const rect = dialog.current.getBoundingClientRect();
    if (event.clientX > rect.right || event.clientX < rect.left || event.clientY < rect.top || event.clientY > rect.bottom) closeCart();
  };
  return <dialog ref={dialog} className="bag-drawer" aria-labelledby="bag-title" onCancel={closeCart} onClose={closeCart} onClick={dismissBackdrop}>
    <header className="bag-header"><h2 id="bag-title"><span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span>Your Shopping Cart <small>{itemCount}</small></h2><button className="icon-button" onClick={closeCart} aria-label="Close shopping bag"><span className="material-symbols-outlined" aria-hidden="true">close</span></button></header>
    {token && items.length > 0 && <div className="bag-delivery"><span className="material-symbols-outlined" aria-hidden="true">local_shipping</span><div>{subtotal >= 15000 ? <strong>You have unlocked free delivery</strong> : <span>Add <strong>{money(15000 - subtotal)}</strong> for free delivery</span>}<div className="bag-progress" role="progressbar" aria-label="Free delivery progress" aria-valuenow={Math.min(subtotal,15000)} aria-valuemin={0} aria-valuemax={15000}><i style={{ width: `${Math.min(100, subtotal / 15000 * 100)}%` }} /></div></div></div>}
    <div className="bag-body" aria-busy={loading || busy}>
      {error && <div className="bag-error" role="alert">{error}<button disabled={busy || loading} onClick={() => refreshCart().catch(() => {})}>Try again</button></div>}
      {!token ? <div className="bag-empty"><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><h3>Your next find is waiting</h3><p>Sign in to save your bag and keep your favourites in one place.</p><Link className="btn btn-primary" to="/login" state={{ from: location }} onClick={closeCart}>Sign in to shop</Link><button className="bag-text-button" onClick={closeCart}>Keep browsing</button></div>
      : loading && !items.length ? <div className="bag-skeleton" role="status">Loading your bag…</div>
      : !items.length ? <div className="bag-empty"><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><h3>A little room for something good.</h3><p>Your shopping bag is empty. Discover your next everyday favourite.</p><Link className="btn btn-primary" to="/products" onClick={closeCart}>Explore the collection</Link></div>
      : items.map(item => { const p = item.product; const id = p?._id || item.productId; return <article className="bag-item" key={id || item._id}>
        <Link className="bag-item-image" to={p?._id ? `/products/${p._id}` : '/products'} onClick={closeCart}>{p?.images?.[0] ? <img src={p.images[0]} alt={p.name} /> : <span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>}</Link>
        <div className="bag-item-info"><span className="bag-item-category">{p?.category?.name || 'CARTIFY COLLECTION'}</span><Link to={p?._id ? `/products/${p._id}` : '/products'} onClick={closeCart}>{p?.name || 'Product unavailable'}</Link><strong>{money(p?.price)}</strong>{(!p || item.quantity > Number(p.stock)) && <small className="bag-stock-error">{Number(p?.stock) > 0 ? `Only ${p.stock} available. Reduce the quantity to continue.` : 'This item is unavailable. Please remove it to continue.'}</small>}
          <div className="bag-item-actions"><div className="bag-quantity"><button aria-label={`Decrease ${p?.name || 'item'} quantity`} disabled={busy || loading || item.quantity <= 1 || !p || Number(p.stock) < 1} onClick={() => updateQuantity(id, Math.min(item.quantity - 1, Number(p.stock))).catch(() => {})}>−</button><span aria-live="polite">{item.quantity}</span><button aria-label={`Increase ${p?.name || 'item'} quantity`} disabled={busy || loading || !p || item.quantity >= p.stock} onClick={() => updateQuantity(id, item.quantity + 1).catch(() => {})}>+</button></div><button className="bag-remove" disabled={busy || loading} onClick={() => removeItem(id).catch(() => {})} aria-label={`Remove ${p?.name || 'item'}`}><span className="material-symbols-outlined" aria-hidden="true">delete</span></button></div>
        </div>
      </article>; })}
    </div>
    {token && items.length > 0 && <footer className="bag-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Delivery</span><span>{shipping ? money(shipping) : 'Free'}</span></div><div className="bag-total"><span>Total</span><strong>{money(subtotal + shipping)}</strong></div>{unavailable || busy || loading ? <button className="bag-checkout" disabled>{unavailable ? 'Review unavailable items' : 'Updating bag…'}</button> : <Link className="bag-checkout" to="/checkout" onClick={closeCart}><span className="material-symbols-outlined" aria-hidden="true">lock</span>Proceed to Checkout</Link>}<Link className="bag-view-cart" to="/cart" onClick={closeCart}>View full cart</Link><p>Cash on delivery · No payment required now</p><button className="bag-text-button" onClick={closeCart}>Continue shopping</button></footer>}
  </dialog>;
}
