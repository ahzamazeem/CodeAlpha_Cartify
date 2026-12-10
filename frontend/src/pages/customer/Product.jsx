import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext';
import ProductCard from '../../components/ProductCard';
import './Product.css';

const Product = () => {
  const { products, loading, error, refresh, refreshing } = useCatalog();
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || params.get('q') || '';
  const sort = params.get('sort') || 'featured';
  const update = (key, value, replace = false) => {
    setParams(current => {
      const next = new URLSearchParams(current);
      ['category', 'stock', 'min', 'max'].forEach(filterKey => next.delete(filterKey));
      if (key === 'search') next.delete('q');
      if (value) next.set(key, value); else next.delete(key);
      return next;
    }, { replace });
  };
  const filtered = useMemo(() => products.filter(product => {
    const text = `${product.name || ''} ${product.description || ''} ${product.category?.name || ''}`.toLowerCase();
    return text.includes(search.trim().toLowerCase());
  }).sort((a, b) => {
    if (sort === 'price-low') return Number(a.price) - Number(b.price);
    if (sort === 'price-high') return Number(b.price) - Number(a.price);
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'top-rated') return Number(b.ratings || 0) - Number(a.ratings || 0) || Number(b.numReviews || 0) - Number(a.numReviews || 0);
    if (sort === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  }), [products, search, sort]);
  return <main className="shop-catalog">
    <section className="shop-catalog-heading"><div className="container"><nav aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>Shop</span></nav></div></section>
    <div className="container shop-catalog-layout">

      <section className="shop-catalog-results" aria-label="Products">
        <div className="shop-catalog-toolbar"><div className="shop-catalog-title"><h1>All Products</h1><p className="shop-results-badge" role="status">{loading ? 'Loading…' : `${filtered.length} items`}</p></div><div className="shop-catalog-menu" aria-label="Product sorting">{[['featured', 'All'], ['newest', 'New Arrivals'], ['top-rated', 'Top Rated']].map(([value, label]) => <button key={value} className={sort === value ? 'active' : ''} aria-pressed={sort === value} onClick={() => update('sort', value)}>{label}</button>)}</div></div>
        <div className="shop-catalog-search-row"><label className="shop-catalog-search"><span className="material-symbols-outlined" aria-hidden="true">search</span><input type="search" aria-label="Search collection" value={search} onChange={e => update('search', e.target.value, true)} placeholder="Search products…" /></label><label className="shop-sort"><span className="visually-hidden">Sort products</span><select value={sort} onChange={e => update('sort', e.target.value)}><option value="featured">Featured</option><option value="newest">Newest arrivals</option><option value="top-rated">Top rated</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select></label></div>
        {loading ? <div className="shop-catalog-grid" aria-label="Loading products">{[1,2,3,4,5,6,7,8].map(item => <div className="shop-product-skeleton" key={item}><div /><span /><span /></div>)}</div> : error ? <div className="shop-empty-state" role="alert"><span className="material-symbols-outlined" aria-hidden="true">cloud_off</span><h2>The collection is taking a moment.</h2><p>{error}</p><button onClick={refresh} disabled={refreshing}>{refreshing ? 'Refreshing…' : 'Try again'}</button></div> : filtered.length ? <><div className="shop-catalog-grid">{filtered.slice(0, 8).map(product => <ProductCard product={product} key={product._id} />)}</div><aside className="shop-promo-banner"><div className="shop-promo-content"><span className="shop-promo-tag">MORE VALUE, EVERY DAY</span><h2>Your next favourite is waiting.</h2><p>Discover the collection. Pay on delivery, and enjoy free shipping on orders of Rs. 15,000 or more.</p><Link to="/about">Discover Cartify</Link></div><div className="shop-promo-highlight"><span className="material-symbols-outlined" aria-hidden="true">local_shipping</span><strong>FREE DELIVERY</strong><span>ON ORDERS RS. 15,000+</span></div></aside>{filtered.length > 8 && <div className="shop-catalog-grid">{filtered.slice(8).map(product => <ProductCard product={product} key={product._id} />)}</div>}</> : <div className="shop-empty-state"><span className="material-symbols-outlined" aria-hidden="true">search_off</span><h2>No products found</h2><p>{search ? `No products match “${search}”. Try a different search term.` : 'Our collection will appear here as new products arrive.'}</p>{search && <button onClick={() => update('search', '')}>Clear search</button>}</div>}
      </section>
    </div>
  </main>;
};
export default Product;

