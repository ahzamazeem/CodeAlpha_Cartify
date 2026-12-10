import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/useAuth';
import './Cart.css';
const money = value => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;
export default function Cart() {
  const { token } = useAuth();
  const { items, itemCount, subtotal, loading, busy, error, refreshCart, updateQuantity, removeItem } = useCart();
  const shipping = subtotal >= 15000 || !items.length ? 0 : 500;
  const unavailable = items.some(item => !item.product || item.quantity > Number(item.product.stock));
  return <main className="cart-page"><div className="container cart-container">
    <div className="cart-title-row"><h1>Your Shopping Cart</h1><Link to="/products" className="cart-continue-link">Continue shopping</Link></div>
    {error && <div className="alert alert-danger" role="alert">{error}<button type="button" className="cart-retry" disabled={loading || busy} onClick={() => refreshCart().catch(() => {})}>Try again</button></div>}
    {!token ? <section className="cart-empty"><div className="cart-empty-icon"><span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span></div><h2>Your next favourite is waiting</h2><p>Sign in to save your shopping cart and keep your finds in one place.</p><Link className="cart-empty-button" to="/login" state={{ from: { pathname: '/cart' } }}>Sign in to shop</Link><Link className="cart-continue-link" to="/products">Explore products</Link></section>
    : loading && !items.length ? <div className="cart-loading" role="status" aria-label="Loading your cart"><div /><div /><div /></div>
    : !items.length ? <section className="cart-empty"><div className="cart-empty-icon"><span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span></div><h2>Your cart is empty</h2><p>Explore the collection and find something you love.</p><Link className="cart-empty-button" to="/products">Browse products</Link></section>
    : <div className="cart-layout"><section className="cart-items-column" aria-label="Cart items" aria-busy={busy || loading}>
      <div className="cart-header-row"><span>Product</span><span>Quantity</span><span>Price</span><span>Total</span></div>
      <div className="cart-item-list">{items.map(item => {
        const product = item.product;
        const id = product?._id || item.productId;
        const stock = Number(product?.stock || 0);
        return <article className="cart-card" key={id || item._id}><div className="cart-item-product"><Link className="product-img-wrapper" to={product?._id ? '/products/' + product._id : '/products'}>{product?.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>}</Link><div className="product-details"><Link to={product?._id ? '/products/' + product._id : '/products'}><h2>{product?.name || 'Product unavailable'}</h2></Link><p>{product?.category?.name || 'Cartify collection'}</p>{(!product || item.quantity > stock) && <p className="cart-stock-error">{stock > 0 ? 'Only ' + stock + ' available. Reduce the quantity.' : 'Unavailable. Remove this item to continue.'}</p>}<button className="remove-btn" disabled={busy || loading} onClick={() => removeItem(id).catch(() => {})} aria-label={'Remove ' + (product?.name || 'item')}><span className="material-symbols-outlined" aria-hidden="true">delete</span>Remove</button></div></div>
        <div className="qty-selector"><button disabled={busy || loading || item.quantity <= 1 || !product || stock < 1} onClick={() => updateQuantity(id, Math.min(item.quantity - 1, stock)).catch(() => {})} aria-label={'Decrease ' + (product?.name || 'item') + ' quantity'}><span className="material-symbols-outlined" aria-hidden="true">remove</span></button><span aria-live="polite">{item.quantity}</span><button disabled={busy || loading || !product || item.quantity >= stock} onClick={() => updateQuantity(id, item.quantity + 1).catch(() => {})} aria-label={'Increase ' + (product?.name || 'item') + ' quantity'}><span className="material-symbols-outlined" aria-hidden="true">add</span></button></div>
        <p className="item-price">{money(product?.price)}</p><strong className="cart-line-total">{money(Number(product?.price || 0) * item.quantity)}</strong></article>;
      })}</div><div className="cart-items-footer">{itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart</div>
    </section><aside className="cart-sidebar"><div className="summary-card"><h2>Order Summary</h2><dl className="summary-details"><div><dt>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt><dd>{money(subtotal)}</dd></div><div><dt>Shipping</dt><dd className={shipping ? '' : 'free-shipping'}>{shipping ? money(shipping) : 'Free'}</dd></div></dl><div className="summary-total"><span>Estimated Total</span><strong>{money(subtotal + shipping)}</strong></div>{unavailable || loading || busy ? <button className="checkout-btn" disabled>{unavailable ? 'Review unavailable items' : 'Updating cart…'}</button> : <Link className="checkout-btn" to="/checkout">Proceed to Checkout</Link>}<div className="secure-badge"><span className="material-symbols-outlined" aria-hidden="true">lock</span><span>No payment required now</span></div></div>
      <div className="perks-box"><div className="perk-item"><span className="material-symbols-outlined" aria-hidden="true">local_shipping</span><div><p>Free Standard Shipping</p><small>On orders of Rs. 15,000 or more</small></div></div><div className="perk-item"><span className="material-symbols-outlined" aria-hidden="true">payments</span><div><p>Cash on Delivery</p><small>Pay when your order arrives</small></div></div></div>
    </aside></div>}
  </div></main>;
}
