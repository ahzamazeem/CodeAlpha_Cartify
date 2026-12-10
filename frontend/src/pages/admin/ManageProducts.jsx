import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import ImagePreview from '../../components/ImagePreview';
import { AdminHeading, AdminIcon, EmptyState, LoadingState, Notice, SearchField, listData, money } from './AdminUI';

const blankForm = { name: '', description: '', price: '', compareAtPrice: '', category: '', stock: '', isFeatured: false };
export default function ManageProducts() {
  const [params] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [files, setFiles] = useState([]);
  const [imageUrls, setImageUrls] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editorOpen, setEditorOpen] = useState(params.get('new') === '1');
  const [query, setQuery] = useState(params.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState('');
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef(null);
  const nameRef = useRef(null);
  const mutationPending = useRef(false);
  const load = async () => {
    const [p, c] = await Promise.all([api.get('/products'), api.get('/categories')]);
    setProducts(listData(p)); setCategories(listData(c));
  };
  useEffect(() => { load().catch(() => setError('Could not load your catalogue. Please refresh to try again.')).finally(() => setLoading(false)); }, []);
  const refresh = async () => {
    setLoading(true); setError('');
    try { await load(); }
    catch (err) { setError(err.response?.data?.message || 'Could not load your catalogue. Please try again.'); }
    finally { setLoading(false); }
  };
  const closeEditor = () => { setEditorOpen(false); setEditingId(''); setForm(blankForm); setFiles([]); setImageUrls(''); if (fileRef.current) fileRef.current.value = ''; };
  const openEditor = (product) => {
    setEditingId(product?._id || '');
    setImageUrls((product?.images || []).join('\n'));
    setForm(product ? { name: product.name, description: product.description, price: product.price, compareAtPrice: product.compareAtPrice || '', category: product.category?._id || product.category || '', stock: product.stock, isFeatured: Boolean(product.isFeatured) } : blankForm);
    setFiles([]); if (fileRef.current) fileRef.current.value = '';
    setEditorOpen(true); setError(''); setMessage('');
    window.requestAnimationFrame(() => { nameRef.current?.focus(); nameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  };
  const submit = async (event) => {
    event.preventDefault();
    if (mutationPending.current) return;
    if (!form.name.trim() || !form.description.trim()) { setError('Enter a product name and description.'); return; }
    if (files.length > 5) { setError('Please choose up to 5 product images.'); return; }
    const urls = imageUrls.split('\n').map(url => url.trim()).filter(Boolean);
    if (!files.length && (!urls.length || urls.length > 5 || urls.some(url => { try { return !['http:', 'https:'].includes(new URL(url).protocol); } catch { return true; } }))) { setError('Upload photos or enter 1–5 valid image URLs, one per line.'); return; }
    if (form.compareAtPrice && Number(form.compareAtPrice) < Number(form.price)) { setError('The original price must be equal to or higher than the selling price.'); return; }
    mutationPending.current = true;
    setBusy(true); setError(''); setMessage('');
    try {
      let data = { ...form, compareAtPrice: form.compareAtPrice || 0, images: urls };
      if (files.length) {
        data = new FormData();
        Object.entries(form).forEach(([key, value]) => data.append(key, key === 'compareAtPrice' ? (value || 0) : String(value)));
        files.forEach((file) => data.append('images', file));
      }
      const response = editingId ? await api.put(`/products/${editingId}`, data) : await api.post('/products', data);
      const savedProduct = response.data.data || response.data;
      const product = { ...savedProduct, category: categories.find((item) => item._id === (savedProduct.category?._id || savedProduct.category)) || savedProduct.category };
      setProducts((current) => editingId ? current.map((item) => item._id === editingId ? product : item) : [...current, product]);
      setMessage(editingId ? 'Product updated successfully.' : 'Your new product is ready for customers.');
      closeEditor();
    } catch (err) { setError(err.response?.data?.message || 'Could not save the product. Please try again.'); }
    finally { mutationPending.current = false; setBusy(false); }
  };
  const remove = async () => {
    if (mutationPending.current) return;
    mutationPending.current = true;
    setDeleting(true); setError(''); setMessage('');
    try { await api.delete(`/products/${deleteId}`); setProducts((items) => items.filter((product) => product._id !== deleteId)); if (editingId === deleteId) closeEditor(); setDeleteId(''); setMessage('Product deleted from the catalogue.'); }
    catch (err) { setError(err.response?.data?.message || 'Could not delete this product.'); }
    finally { mutationPending.current = false; setDeleting(false); }
  };
  const filtered = products.filter((product) => product.name.toLowerCase().includes(query.trim().toLowerCase()) && (!categoryFilter || (product.category?._id || product.category) === categoryFilter) && (!stockFilter || (stockFilter === 'available' ? product.stock > 0 : stockFilter === 'low' ? product.stock > 0 && product.stock <= 5 : product.stock === 0)));
  const change = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  return <section>
    <AdminHeading eyebrow="CATALOGUE" title="Products" description="Everything you sell, beautifully organised."><button className="aw-button aw-button-secondary" onClick={refresh} disabled={loading || busy || deleting}><AdminIcon name="refresh" />Refresh</button><button className="aw-button aw-button-primary" onClick={() => openEditor()} disabled={busy || deleting || loading}><AdminIcon name="plus" />Add product</button></AdminHeading>
    <Notice error={error} message={message} />
    {editorOpen && <form className="aw-panel aw-editor" onSubmit={submit}>
      <div className="aw-panel-heading"><div><h2>{editingId ? 'Edit product' : 'Create a product'}</h2><p>Give your customers the details they need.</p></div><button className="aw-icon-button" type="button" onClick={closeEditor} disabled={busy || deleting} aria-label="Close product editor"><AdminIcon name="close" /></button></div>
      <fieldset className="aw-form-grid" disabled={busy || deleting}>
        <label className="aw-field">Product name<input ref={nameRef} required maxLength={160} value={form.name} onChange={change('name')} placeholder="e.g. Everyday wireless headphones" /></label>
        <label className="aw-field">Category<select required value={form.category} onChange={change('category')}><option value="">Choose a category</option>{categories.map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}</select></label>
        <label className="aw-field aw-field-full">Description<textarea rows="3" required value={form.description} onChange={change('description')} placeholder="Materials, features, sizing and everything worth knowing." /></label>
        <label className="aw-field">Selling price (Rs.)<input type="number" min="0" step="0.01" required value={form.price} onChange={change('price')} placeholder="0.00" /></label>
        <label className="aw-field">Original price (optional)<input type="number" min="0" step="0.01" value={form.compareAtPrice} onChange={change('compareAtPrice')} placeholder="Price before discount" /></label>
        <label className="aw-field">Available stock<input type="number" min="0" step="1" required value={form.stock} onChange={change('stock')} placeholder="0" /></label>
        <label className="aw-field">Upload product photos<input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} /><small>Up to 5 photos. New uploads replace the image URLs below.</small></label>
        <label className="aw-field aw-field-full">Image URLs<textarea rows="3" value={imageUrls} onChange={event => setImageUrls(event.target.value)} disabled={files.length > 0} placeholder="https://your-image-host.com/product.webp" /><small>One URL per line. The first image appears in the hero and product cards; the second appears on hover. Update these any time.</small></label>
        <div className="aw-field-full"><ImagePreview files={files} urls={imageUrls.split('\n').map(url => url.trim())} />{files.length > 0 && <button type="button" className="aw-button aw-button-secondary aw-button-small" onClick={() => { setFiles([]); if (fileRef.current) fileRef.current.value = ''; }}>Use image URLs instead</button>}</div>
        <label className="aw-checkbox aw-field-full"><input type="checkbox" checked={form.isFeatured} onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))} /><span><strong>Feature this product</strong><small>Prioritise this product in the homepage carousel and featured collection. In-stock products with photos appear in the carousel.</small></span></label>
      </fieldset>
      <div className="aw-form-actions">{!categories.length && <p>Create a <Link to="/admin/categories">category</Link> before adding products.</p>}<button type="button" className="aw-button aw-button-secondary" onClick={closeEditor} disabled={busy || deleting}>Cancel</button><button className="aw-button aw-button-primary" disabled={busy || deleting || loading || !categories.length}>{busy ? 'Saving product…' : editingId ? 'Save changes' : 'Create product'}</button></div>
    </form>}
    <section className="aw-panel">
      <div className="aw-panel-heading"><div><h2>Product catalogue <span className="aw-counter">{products.length}</span></h2><p>Keep your prices and stock up to date.</p></div></div>
      <div className="aw-toolbar"><SearchField value={query} onChange={setQuery} placeholder="Search products…" /><select className="aw-select" aria-label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="">All categories</option>{categories.map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}</select><select className="aw-select" aria-label="Filter by stock" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}><option value="">All stock levels</option><option value="available">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select></div>
      {loading ? <LoadingState label="Loading products…" /> : filtered.length ? <div className="aw-table-scroll"><table className="aw-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Inventory</th><th>Actions</th></tr></thead><tbody>{filtered.map((product) => <tr key={product._id}><td><div className="aw-product-cell">{product.images?.[0] ? <img src={product.images[0]} alt="" /> : <span className="aw-product-placeholder"><AdminIcon name="box" /></span>}<div><strong>{product.name}</strong><small>{product.isFeatured ? 'Featured product' : `SKU · ${product._id.slice(-8).toUpperCase()}`}</small></div></div></td><td>{product.category?.name || 'Uncategorised'}</td><td className="aw-nowrap">{money(product.price)}{product.compareAtPrice > product.price && <small><s>{money(product.compareAtPrice)}</s></small>}</td><td><span className={`aw-status ${product.stock === 0 ? 'aw-status-cancelled' : product.stock <= 5 ? 'aw-status-pending' : 'aw-status-delivered'}`}>{product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}</span></td><td>{deleteId === product._id ? <div className="aw-confirm"><small>Delete this product?</small><button className="aw-button aw-button-danger aw-button-small" disabled={busy || deleting} onClick={remove}>{deleting ? 'Deleting…' : 'Delete'}</button><button className="aw-button aw-button-secondary aw-button-small" disabled={busy || deleting} onClick={() => setDeleteId('')}>Keep</button></div> : <div className="aw-row-actions"><button className="aw-button aw-button-secondary aw-button-small" disabled={busy || deleting} onClick={() => openEditor(product)}>Edit</button><button className="aw-button aw-button-quiet aw-button-small" disabled={busy || deleting} onClick={() => setDeleteId(product._id)}>Delete</button></div>}</td></tr>)}</tbody></table></div> : <EmptyState title={products.length ? 'No matching products' : 'Build your collection'} description={products.length ? 'Try another search or change your filters.' : 'Add your first product to start filling your storefront.'} />}
      <div className="aw-table-footer">{filtered.length} of {products.length} products</div>
    </section>
  </section>;
}

