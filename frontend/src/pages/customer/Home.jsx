import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import CatalogImage from '../../components/CatalogImage';
import { useCatalog } from '../../context/CatalogContext';
import { collectionsFromCatalog, featuredFirst, money, newestFirst } from '../../data/catalog';
import './Home.css';

function ProductSkeletons() {
  return <div className="shop-featured-grid" aria-label="Loading products" aria-busy="true">{[1, 2, 3, 4].map(item => <div className="shop-product-skeleton" key={item}><div /><span /><span /></div>)}</div>;
}

function Hero({ products, loading }) {
  const slides = useMemo(() => [...products].filter(product => product.images?.[0] && product.stock > 0).sort(featuredFirst).slice(0, 5), [products]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const currentIndex = index % (slides.length || 1);
  const product = slides[currentIndex];
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReducedMotion(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (paused || hovering || reducedMotion || slides.length < 2) return;
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') setIndex(value => (value + 1) % slides.length); }, 6500);
    return () => clearInterval(timer);
  }, [paused, hovering, reducedMotion, slides.length]);
  return <section className="edit-hero" aria-label="Featured collection" aria-roledescription="carousel" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} onFocusCapture={() => setPaused(true)}>
    <div className="edit-hero-copy">
      <span className="edit-kicker"><span className="material-symbols-outlined" aria-hidden="true">auto_awesome</span> THE EVERYDAY UPGRADE</span>
      <h1>Good finds.<br />Great <span>everydays.</span></h1>
      <p>A fresh perspective on the things you love. Discover your next favourite, all in one place.</p>
      <div className="edit-hero-actions"><Link className="shop-primary-link" to="/products">Discover the collection</Link><Link className="edit-secondary-link" to="/products?sort=newest">Explore new arrivals</Link></div>
      <div className="edit-hero-footnote"><span className="material-symbols-outlined" aria-hidden="true">local_shipping</span> A little extra, on us. Free delivery from Rs. 15,000.</div>
    </div>
    <div className="edit-hero-stage">
      <span className="edit-stage-label">THE CARTIFY EDIT</span>
      <span className="edit-price-badge">{product ? money(product.price) : 'CURATED EDIT'}</span>
      <span className="edit-stage-index">0{currentIndex + 1}</span>
      {product ? <div className="edit-slide" key={product._id} role="group" aria-roledescription="slide" aria-label={`${currentIndex + 1} of ${slides.length}: ${product.name}`}>
        <Link className="edit-hero-image" to={`/products/${product._id}`} aria-label={`Discover ${product.name}`}><CatalogImage src={product.images[0]} alt={product.name} fetchPriority="high" /></Link>
        <div className="edit-hero-product"><div><span>{product.category?.name || 'Selected for you'}</span><Link to={`/products/${product._id}`}>{product.name}</Link></div><strong>{money(product.price)}</strong></div>
      </div> : <div className="edit-hero-unavailable"><span className="material-symbols-outlined" aria-hidden="true">{loading ? 'hourglass_top' : 'shopping_bag'}</span><p>{loading ? 'Finding your next favourite…' : 'A new collection is on its way.'}</p></div>}
      {slides.length > 1 && <div className="edit-carousel-controls"><div className="edit-carousel-dots" aria-label="Choose featured product">{slides.map((item, slide) => <button key={item._id} className={slide === currentIndex ? 'active' : ''} aria-label={`Show ${item.name}`} aria-pressed={slide === currentIndex} onClick={() => { setIndex(slide); setPaused(true); }} />)}</div><span>{currentIndex + 1} / {slides.length}</span></div>}
    </div>
  </section>;
}

export default function Home() {
  const { products, categories, loading, error, refreshing, refresh } = useCatalog();
  const collections = useMemo(() => collectionsFromCatalog(products, categories), [products, categories]);
  const populated = collections.filter(item => item.count > 0);
  const featured = useMemo(() => [...products].sort(featuredFirst).slice(0, 4), [products]);
  const newest = useMemo(() => [...products].filter(item => item.images?.[0]).sort(newestFirst).slice(0, 2), [products]);
  return <main className="shop-home">
    <div className="container edit-browse-line"><span>Considered essentials. Everyday possibilities.</span><Link to="/products?stock=available">Explore what’s in stock</Link></div>
    <Hero products={products} loading={loading} />
    <div className="container"><div className="edit-assurances">{[['local_shipping', 'Delivered to your door', 'Free shipping from Rs. 15,000'], ['payments', 'Shop with confidence', 'Cash on delivery available'], ['favorite', 'Find it. Love it. Save it.', 'Your favourites in one place'], ['package_2', 'With you, every step', 'Order updates in your account']].map(([icon, title, text]) => <div key={icon}><span className="material-symbols-outlined" aria-hidden="true">{icon}</span><div><strong>{title}</strong><span>{text}</span></div></div>)}</div></div>
    <section className="container shop-home-section" id="shop-collections"><div className="shop-section-heading"><div><span className="shop-eyebrow">FIND YOUR EVERYDAY</span><h2>A world of good choices.</h2></div><Link to="/products" className="shop-text-link">Shop all collections</Link></div>
      {loading ? <div className="edit-collections">{[1, 2, 3, 4].map(item => <div className="shop-collection-skeleton" key={item} />)}</div> : populated.length > 0 ? <div className="edit-collections">{populated.slice(0, 4).map(category => <Link key={category._id} className="edit-collection" to={`/products?category=${category._id}`}><div><CatalogImage src={category.photo} fallbackSrc={category.fallbackPhoto} alt={category.name} loading="lazy" /></div><span><strong>{category.name}</strong><small>{category.count} {category.count === 1 ? 'find' : 'finds'} to explore</small></span><span className="material-symbols-outlined" aria-hidden="true">add</span></Link>)}</div> : <p className="edit-muted">{error ? 'Collections will be back shortly.' : 'New collections will appear here as they arrive.'}</p>}
    </section>
    <section className="edit-featured"><div className="container shop-home-section"><div className="shop-section-heading"><div><span className="shop-eyebrow">WORTH A CLOSER LOOK</span><h2>Your next favourites.</h2><p>Small upgrades. A little more you.</p></div><Link to="/products" className="shop-text-link">View all products</Link></div>
      {error && <div className="edit-catalog-notice" role="alert"><p>{products.length ? 'Showing the last loaded collection. ' : ''}{error}</p><button onClick={refresh} disabled={refreshing}>{refreshing ? 'Refreshing…' : 'Try again'}</button></div>}
      {loading ? <ProductSkeletons /> : featured.length > 0 ? <div className="shop-featured-grid">{featured.map(product => <ProductCard key={product._id} product={product} />)}</div> : !error && <div className="shop-empty-state"><h3>Something good is on its way.</h3><p>New products will appear here as they arrive.</p></div>}
    </div></section>
    {newest.length > 0 && <section className="container shop-home-section"><div className="shop-section-heading"><div><span className="shop-eyebrow">FRESH PERSPECTIVES</span><h2>New in. Stand out.</h2></div><Link to="/products?sort=newest" className="shop-text-link">See the latest</Link></div><div className="edit-new-grid">{newest.map((product, index) => <article className="edit-new-card" key={product._id}><span className="edit-new-ribbon">NEW {String(index + 1).padStart(2, '0')}</span><div><span className="shop-eyebrow">{product.category?.name || 'JUST DISCOVERED'}</span><h3>{product.name}</h3><p>{money(product.price)}</p><Link to={`/products/${product._id}`} className="shop-primary-link">Discover this find</Link></div><Link to={`/products/${product._id}`} aria-label={`View ${product.name}`}><CatalogImage src={product.images[1] || product.images[0]} fallbackSrc={product.images[0]} alt={product.name} loading="lazy" /></Link></article>)}</div></section>}
    <section className="container edit-membership"><div><span className="shop-eyebrow">MAKE IT YOURS</span><h2>Good taste.<br />All in one place.</h2></div><div><p>Keep a little collection of everything you love. Save your favourites and come back when the moment feels right.</p><Link to="/wishlist" className="shop-primary-link">Explore your wishlist</Link></div><span className="material-symbols-outlined edit-membership-icon" aria-hidden="true">favorite</span></section>
  </main>;
}
