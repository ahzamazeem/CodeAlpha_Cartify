import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import ProductCard from '../../components/ProductCard';
import './ProductDetails.css';

const ProductDetailsContent = ({ id }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAuth();
  const { addItem } = useCart();
  const { isSaved, toggleWishlist, busy: wishlistBusy, loading: wishlistLoading } = useWishlist();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [failedImages, setFailedImages] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [loadedId, setLoadedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/products/${id}/reviews`).catch(() => ({ data: [] })),
      api.get('/products').catch(() => ({ data: [] })),
    ]).then(([productRes, reviewRes, productsRes]) => {
      if (!active) return;
      const liveProducts = Array.isArray(productsRes.data) ? productsRes.data : productsRes.data?.data || [];
      setProduct(productRes.data); setQuantity(1);
      setReviews(reviewRes.data || []);
      setAllProducts(liveProducts); setError(''); setMessage(''); setLoadedId(id);
    }).catch(() => { if (active) { setProduct(null); setError('This product could not be found.'); setLoadedId(id); } });
    return () => { active = false; };
  }, [id]);

  const images = product?.images?.filter(Boolean) || [];
  const activeImage = images.includes(selectedImage) ? selectedImage : images[0];
  const failImage = (image) => setFailedImages(current => current.includes(image) ? current : [...current, image]);
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const categoryId = product.category?._id || product.category;
    const similar = allProducts.filter((item) => item._id !== product._id && (item.category?._id || item.category) === categoryId);
    const remaining = allProducts.filter((item) => item._id !== product._id && !similar.some((same) => same._id === item._id));
    return [...similar, ...remaining].slice(0, 4);
  }, [allProducts, product]);

  const addToCart = async (goToCheckout = false) => {
    if (!token) return navigate('/login', { state: { from: location } });
    setBusy(true); setError(''); setMessage('');
    try {
      await addItem(id, quantity, !goToCheckout);
      if (goToCheckout) return navigate('/checkout');
      setMessage('Added to your shopping bag.');
    } catch (err) { setError(err.response?.data?.message || 'Could not update your shopping bag.'); }
    finally { setBusy(false); }
  };

  const addToWishlist = async () => {
    if (!token) return navigate('/login', { state: { from: location } });
    setError(''); setMessage('');
    try {
      const next = await toggleWishlist(id);
      setMessage(next.some(item => item._id === id) ? 'Saved to your wishlist.' : 'Removed from your wishlist.');
    }
    catch (err) { setError(err.response?.data?.message || 'Could not update your wishlist.'); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!token) return navigate('/login', { state: { from: location } });
    setBusy(true); setError(''); setMessage('');
    try {
      await api.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewComment });
      const [reviewRes, productRes] = await Promise.all([api.get(`/products/${id}/reviews`), api.get(`/products/${id}`)]);
      setReviews(reviewRes.data || []); setProduct(productRes.data); setReviewComment(''); setReviewRating(5); setMessage('Thank you for sharing your review.');
    } catch (err) { setError(err.response?.data?.message || 'Your review could not be submitted.'); }
    finally { setBusy(false); }
  };

  if (loadedId !== id) return <main className="product-detail-page"><div className="container detail-loading"><div className="detail-loading-image" /><div className="detail-loading-copy"><span /><span /><span /><span /></div></div></main>;
  if (error && !product) return <main className="product-detail-page"><div className="container detail-error"><span className="material-symbols-outlined detail-error-icon" aria-hidden="true">search_off</span><h1>Product not found</h1><p>{error} Explore the collection to find something else you love.</p><Link to="/products" className="detail-back-link">Back to products</Link></div></main>;

  const oldPrice = Number(product.compareAtPrice || 0);
  const discount = oldPrice > Number(product.price) ? Math.round((1 - Number(product.price) / oldPrice) * 100) : 0;

  return <main className="product-detail-page"><div className="container detail-container">
    <nav className="detail-breadcrumb" aria-label="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/products">Shop</Link><span>/</span><span>{product.category?.name || 'Product'}</span></nav>
    {message && <div className="alert alert-success detail-alert" role="status">{message}</div>}{error && <div className="alert alert-danger detail-alert" role="alert">{error}</div>}
    <section className="detail-product-grid">
      <div className="detail-gallery"><div className="detail-main-image">{activeImage && !failedImages.includes(activeImage) ? <img src={activeImage} alt={product.name} onError={() => failImage(activeImage)} /> : <div className="detail-image-placeholder"><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span><span>Image coming soon</span></div>}<button className={`detail-favorite ${isSaved(id) ? "is-saved" : ""}`} type="button" disabled={wishlistBusy || wishlistLoading} onClick={addToWishlist} aria-label={isSaved(id) ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={isSaved(id)}><span className="material-symbols-outlined" aria-hidden="true">favorite</span></button>{product.isFeatured && <span className="detail-image-label">CARTIFY FEATURED</span>}</div>{images.length > 1 && <div className="detail-thumbnails">{images.map((image, index) => <button key={`${image}-${index}`} className={`detail-thumb ${activeImage === image ? 'active' : ''}`} onClick={() => setSelectedImage(image)} aria-label={`Show product image ${index + 1}`} aria-pressed={activeImage === image}>{failedImages.includes(image) ? <span className="material-symbols-outlined" aria-hidden="true">image_not_supported</span> : <img src={image} alt="" onError={() => failImage(image)} />}</button>)}</div>}</div>

      <div className="detail-info"><div className="detail-title-group"><span className="detail-series">{product.category?.name || 'CARTIFY COLLECTION'}</span><h1>{product.name}</h1><div className="detail-rating"><span className="material-symbols-outlined">star</span><strong>{Number(product.ratings || 0).toFixed(1)}</strong><span>({product.numReviews || reviews.length} reviews)</span></div></div>
        <div className="detail-price-area"><div className="detail-price-box"><span className="detail-current-price">Rs. {Number(product.price).toLocaleString('en-PK')}</span>{oldPrice > Number(product.price) && <span className="detail-old-price">Rs. {oldPrice.toLocaleString('en-PK')}</span>}</div>{discount > 0 && <span className="detail-discount">Save {discount}% today</span>}</div>
        <p className="detail-description">{product.description}</p>
        <div className="detail-availability"><span className={`availability-dot ${product.stock > 0 ? 'available' : ''}`} />{product.stock > 0 ? `${product.stock} available in stock` : 'Currently out of stock'}</div>
        <div className="detail-quantity-area"><div className="detail-quantity-control"><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} aria-label="Decrease quantity"><span className="material-symbols-outlined">remove</span></button><span>{quantity}</span><button type="button" onClick={() => setQuantity((value) => Math.min(Number(product.stock) || 1, value + 1))} disabled={quantity >= product.stock} aria-label="Increase quantity"><span className="material-symbols-outlined">add</span></button></div><span className="detail-stock-note">{product.stock > 0 ? `${product.stock} items left` : 'Unavailable'}</span></div>
        <div className="detail-action-buttons"><button type="button" className="detail-add-button" disabled={!product.stock || busy} onClick={() => addToCart(false)}><span className="material-symbols-outlined">shopping_cart</span>{busy ? 'Please wait…' : 'Add to Cart'}</button><button type="button" className="detail-buy-button" disabled={!product.stock || busy} onClick={() => addToCart(true)}><span className="material-symbols-outlined">bolt</span>Buy Now</button></div>
        <div className="detail-trust-row"><div><span className="material-symbols-outlined">local_shipping</span><small>Reliable delivery</small></div><div><span className="material-symbols-outlined">verified_user</span><small>Secure checkout</small></div><div><span className="material-symbols-outlined">assignment_return</span><small>Easy support</small></div></div>
      </div>
    </section>

    <section className="detail-tabs-panel"><div className="detail-tabs-header" role="tablist" aria-label="Product information">{[['description', 'Description'], ['specifications', 'Specifications'], ['reviews', `Reviews (${reviews.length})`]].map(([tab, label], index) => <button key={tab} id={`detail-tab-${tab}`} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)} role="tab" aria-selected={activeTab === tab} aria-controls="detail-tab-panel" tabIndex={activeTab === tab ? 0 : -1} onKeyDown={event => { const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']; if (!keys.includes(event.key)) return; event.preventDefault(); const tabs = event.currentTarget.parentElement.querySelectorAll('[role="tab"]'); const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowRight' ? 1 : -1) + 3) % 3; tabs[next].focus(); tabs[next].click(); }}>{label}</button>)}</div><div className="detail-tabs-body" id="detail-tab-panel" role="tabpanel" aria-labelledby={`detail-tab-${activeTab}`} tabIndex={0}>
      {activeTab === 'description' && <div className="detail-description-tab"><h2>About this product</h2><p>{product.description}</p><div className="detail-feature-grid"><div className="detail-feature"><span className="material-symbols-outlined">inventory_2</span><div><strong>Carefully selected</strong><p>A quality find selected for everyday use.</p></div></div><div className="detail-feature"><span className="material-symbols-outlined">local_mall</span><div><strong>Simple ordering</strong><p>Add it to your cart and complete checkout in a few steps.</p></div></div><div className="detail-feature"><span className="material-symbols-outlined">support_agent</span><div><strong>Here to help</strong><p>Contact the store if you need help with your order.</p></div></div><div className="detail-feature"><span className="material-symbols-outlined">verified</span><div><strong>Product details</strong><p>Price and stock information come from the current store listing.</p></div></div></div></div>}
      {activeTab === 'specifications' && <div><h2>Product specifications</h2><dl className="detail-spec-list"><div><dt>Product</dt><dd>{product.name}</dd></div><div><dt>Category</dt><dd>{product.category?.name || 'General'}</dd></div><div><dt>Price</dt><dd>Rs. {Number(product.price).toLocaleString('en-PK')}</dd></div><div><dt>Availability</dt><dd>{product.stock > 0 ? 'In stock' : 'Out of stock'}</dd></div><div><dt>Customer rating</dt><dd>{Number(product.ratings || 0).toFixed(1)} / 5</dd></div></dl></div>}
      {activeTab === 'reviews' && <div className="detail-reviews"><h2>Customer reviews</h2><p className="detail-review-summary"><strong>{Number(product.ratings || 0).toFixed(1)} / 5</strong><span className="material-symbols-outlined">star</span><span>Based on {reviews.length} review{reviews.length === 1 ? '' : 's'}</span></p>{reviews.length ? <div className="detail-review-list">{reviews.map((review) => <article className="detail-review" key={review._id}><div className="detail-review-heading"><strong>{review.name || review.user?.name || 'Customer'}</strong><span><span className="material-symbols-outlined">star</span>{review.rating} / 5</span></div><p>{review.comment}</p><small>{review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}</small></article>)}</div> : <p className="text-muted">Be the first to share your thoughts on this product.</p>}
        <form className="detail-review-form" onSubmit={submitReview}><h3>Write a review</h3><label>Rating<select className="form-select" value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}</select></label><label>Your review<textarea className="form-control" rows="3" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} required minLength="2" placeholder="What did you think of this product?" /></label><button className="btn btn-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit review'}</button>{!token && <small className="text-muted">Sign in to share your review.</small>}</form>
      </div>}
    </div></section>

    {relatedProducts.length > 0 && <section className="detail-related"><div className="detail-related-heading"><div><span className="detail-series">MORE TO DISCOVER</span><h2>You may also like</h2></div><Link to="/products">View all products</Link></div><div className="row g-4">{relatedProducts.map((item) => <div className="col-6 col-md-4 col-xl-3" key={item._id}><ProductCard product={item} /></div>)}</div></section>}
  </div></main>;
};

export default function ProductDetails() {
  const { id } = useParams();
  return <ProductDetailsContent key={id} id={id} />;
}
