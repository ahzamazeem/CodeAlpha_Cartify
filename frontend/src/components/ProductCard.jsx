import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import CatalogImage from './CatalogImage';
import './ProductCard.css';

const ProductCard = ({ product, hideWishlist = false }) => {
  const { token } = useAuth();
  const { addItem } = useCart();
  const { isSaved, toggleWishlist, busy: wishlistBusy, loading: wishlistLoading } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const inStock = Number(product.stock) > 0;
  const price = Number(product.price || 0);
  const oldPrice = Number(product.compareAtPrice || 0);
  const saved = isSaved(product._id);
  const signIn = () => navigate('/login', { state: { from: location } });
  const add = async () => {
    if (!token) return signIn();
    setAdding(true); setError(''); setMessage('');
    try { await addItem(product._id, 1); }
    catch (err) { setError(err.response?.data?.message || err.message || 'Could not add this item. Please try again.'); }
    finally { setAdding(false); }
  };
  const save = async () => {
    if (!token) return signIn();
    setError(''); setMessage('');
    try {
      const next = await toggleWishlist(product._id);
      setMessage(next.some(item => item._id === product._id) ? 'Saved to your wishlist' : 'Removed from your wishlist');
    } catch (err) { setError(err.response?.data?.message || err.message || 'Could not update this item. Please try again.'); }
  };
  return <article className="shop-product-card">
    <div className="shop-product-visual">
      <Link to={`/products/${product._id}`} className="shop-product-image" aria-label={`View ${product.name}`}>
        <CatalogImage src={product.images?.[0]} fallbackSrc={product.images?.[1]} alt={product.name} loading="lazy" />
        {product.images?.[1] && <CatalogImage className="shop-product-alternate" src={product.images[1]} alt="" loading="lazy" />}
      </Link>
      {(!inStock || oldPrice > price || product.isFeatured) && <span className={`shop-product-tag ${!inStock ? 'is-sold-out' : ''}`}>{!inStock ? 'Sold out' : oldPrice > price ? `${Math.round((1 - price / oldPrice) * 100)}% off` : 'Featured'}</span>}
      {!hideWishlist && <button className={`shop-save-button ${saved ? 'is-saved' : ''}`} onClick={save} disabled={wishlistBusy || wishlistLoading} aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`} aria-pressed={saved}><span className="material-symbols-outlined" aria-hidden="true">favorite</span></button>}
      <Link className="shop-view-button" to={`/products/${product._id}`} aria-label={`View details for ${product.name}`}><span className="material-symbols-outlined" aria-hidden="true">visibility</span></Link>
    </div>
    <div className="shop-product-body">
      <div className="shop-product-topline"><span>{product.category?.name || 'Cartify collection'}</span>{Number(product.numReviews) > 0 && <span className="shop-product-rating"><span className="material-symbols-outlined" aria-hidden="true">star</span>{Number(product.ratings || 0).toFixed(1)} <small>({product.numReviews})</small></span>}</div>
      <Link className="shop-product-name" to={`/products/${product._id}`}>{product.name}</Link>
      <div className="shop-product-commerce-row">
        <div className="shop-product-price"><strong>Rs. {price.toLocaleString('en-PK')}</strong>{oldPrice > price && <del>Rs. {oldPrice.toLocaleString('en-PK')}</del>}</div>
        <button className="shop-add-button" disabled={!inStock || adding} onClick={add}><span className="material-symbols-outlined" aria-hidden="true">{adding ? 'hourglass_top' : 'add_shopping_cart'}</span>{adding ? 'Adding…' : inStock ? 'Add to Cart' : 'Out of stock'}</button>
      </div>
      {error && <p className="shop-card-error" role="alert">{error}</p>}
      {message && <p className="shop-card-message" role="status">{message}</p>}
    </div>
  </article>;
};
export default ProductCard;
