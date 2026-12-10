import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import { useWishlist } from '../../context/WishlistContext';
import './MyOrders.css';

export default function Wishlist() {
  const { products: savedProducts, loading, busy, error, toggleWishlist, refreshWishlist } = useWishlist();
  const products = savedProducts.filter(product => product?._id);
  const [actionError, setActionError] = useState('');
  const [removing, setRemoving] = useState('');
  const [notice, setNotice] = useState('');
  const removingRef = useRef(false);

  const remove = async product => {
    if (removingRef.current || busy) return;
    removingRef.current = true; setRemoving(product._id); setActionError(''); setNotice('');
    try {
      await toggleWishlist(product._id);
      setNotice(`${product.name} was removed from your wishlist.`);
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'We could not remove this item. Please try again.');
    } finally {
      removingRef.current = false;
      setRemoving('');
    }
  };

  return <main className="wishlist-page"><div className="container my-orders-container">
    <header className="orders-page-heading"><div><p className="orders-eyebrow">YOUR PERSONAL COLLECTION</p><h1>Saved for a little later.</h1><p>Your favourite finds, all in one place. Add them to your bag when the time feels right.</p></div><Link to="/products" className="orders-shop-link"><span className="material-symbols-outlined" aria-hidden="true">storefront</span>Keep exploring</Link></header>
    <div className="wishlist-list-heading"><h2>My wishlist <span>{loading ? '—' : products.length}</span></h2><span><span className="material-symbols-outlined" aria-hidden="true">favorite</span>Worth coming back to</span></div>
    {(error || actionError) && <div className="orders-error" role="alert"><span>{actionError || error}</span><button type="button" onClick={() => { setActionError(''); refreshWishlist().catch(() => {}); }} disabled={loading || busy}>Try again</button></div>}
    {notice && <p className="wishlist-notice" role="status"><span className="material-symbols-outlined" aria-hidden="true">check_circle</span>{notice}</p>}
    {loading ? <div className="wishlist-grid wishlist-loading" role="status" aria-label="Loading your wishlist">{[1, 2, 3, 4].map(item => <div className="wishlist-skeleton" key={item} aria-hidden="true"><div /><span /><span /></div>)}</div>
      : products.length ? <div className="wishlist-grid">{products.map(product => <div className="wishlist-product" key={product._id}><ProductCard product={product} hideWishlist /><button type="button" className="wishlist-remove" disabled={Boolean(removing) || busy} onClick={() => remove(product)} aria-label={`Remove ${product.name} from wishlist`}><span className="material-symbols-outlined" aria-hidden="true">{removing === product._id ? 'hourglass_top' : 'close'}</span>{removing === product._id ? 'Removing…' : 'Remove from wishlist'}</button></div>)}</div>
        : !error && !actionError && <section className="orders-empty wishlist-empty"><span className="material-symbols-outlined" aria-hidden="true">favorite_border</span><h2>A place for your favourites.</h2><p>Save the pieces you love while you browse. They will be waiting right here.</p><Link to="/products">Find your next favourite<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link></section>}
    <div className="wishlist-footer-note"><span className="material-symbols-outlined" aria-hidden="true">info</span>Saved items are not reserved. Prices and availability may change.</div>
  </div></main>;
}
