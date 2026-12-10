import { useEffect, useRef, useState } from 'react';
import api from '../../services/api';
import { AdminHeading, AdminIcon, EmptyState, LoadingState, Notice, SearchField, listData } from './AdminUI';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState('');
  const [deleting, setDeleting] = useState(false);
  const inputRef = useRef(null);
  const imageRef = useRef(null);
  const mutationPending = useRef(false);
  const load = async () => {
    const [categoryResponse, productResponse] = await Promise.all([api.get('/categories'), api.get('/products')]);
    setCategories(listData(categoryResponse)); setProducts(listData(productResponse));
  };
  useEffect(() => { load().catch(() => setError('Could not load categories. Please refresh to try again.')).finally(() => setLoading(false)); }, []);
  const refresh = async () => {
    setLoading(true); setError('');
    try { await load(); }
    catch (err) { setError(err.response?.data?.message || 'Could not load categories. Please try again.'); }
    finally { setLoading(false); }
  };
  const reset = () => { setName(''); setImage(null); setEditingId(''); if (imageRef.current) imageRef.current.value = ''; };
  const edit = (category) => { setName(category.name); setEditingId(category._id); setImage(null); if (imageRef.current) imageRef.current.value = ''; inputRef.current?.focus(); inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const submit = async (event) => {
    event.preventDefault();
    if (mutationPending.current || !name.trim()) return;
    mutationPending.current = true;
    setBusy(true); setError(''); setMessage('');
    try {
      const data = new FormData(); data.append('name', name.trim()); if (image) data.append('image', image);
      const response = editingId ? await api.put(`/categories/${editingId}`, data) : await api.post('/categories', data);
      const category = response.data.data || response.data;
      setCategories((current) => editingId ? current.map((item) => item._id === editingId ? category : item) : [...current, category]);
      setMessage(editingId ? 'Category updated successfully.' : 'New category added to your store.'); reset();
    } catch (err) { setError(err.response?.data?.message || 'Could not save this category. Please try again.'); }
    finally { mutationPending.current = false; setBusy(false); }
  };
  const remove = async () => {
    if (mutationPending.current) return;
    mutationPending.current = true;
    setDeleting(true); setError(''); setMessage('');
    try { await api.delete(`/categories/${deleteId}`); setCategories((items) => items.filter((category) => category._id !== deleteId)); if (editingId === deleteId) reset(); setDeleteId(''); setMessage('Category deleted.'); }
    catch (err) { setError(err.response?.data?.message || 'Could not delete the category. Move its products to another category first.'); }
    finally { mutationPending.current = false; setDeleting(false); }
  };
  const filtered = categories.filter((category) => category.name.toLowerCase().includes(query.toLowerCase()));
  return <section><AdminHeading eyebrow="CATALOGUE COLLECTIONS" title="Categories" description="Help customers find their next favourite thing."><button className="aw-button aw-button-secondary" onClick={refresh} disabled={loading || busy || deleting}><AdminIcon name="refresh" />Refresh</button></AdminHeading><Notice error={error} message={message} />
    <div className="aw-category-layout"><form className="aw-panel aw-category-editor" onSubmit={submit}><div className="aw-panel-heading"><div><h2>{editingId ? 'Edit category' : 'Add a category'}</h2><p>Bring similar products together.</p></div><span className="aw-soft-icon"><AdminIcon name="grid" /></span></div><fieldset className="aw-category-fields" disabled={busy || deleting}><label className="aw-field">Category name<input ref={inputRef} required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Home & living" /></label><label className="aw-field">Cover image (optional)<input ref={imageRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files[0] || null)} /><small>{editingId ? 'Choose a photo to replace the current cover.' : 'A clear photo makes your collection easier to explore.'}</small></label><button className="aw-button aw-button-primary" disabled={busy || deleting || !name.trim()}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Create category'}</button>{editingId && <button type="button" className="aw-button aw-button-secondary" onClick={reset} disabled={busy || deleting}>Cancel editing</button>}</fieldset></form>
      <section className="aw-panel"><div className="aw-panel-heading"><div><h2>Your collections <span className="aw-counter">{categories.length}</span></h2><p>Organise, update and refine your catalogue.</p></div></div><div className="aw-toolbar"><SearchField value={query} onChange={setQuery} placeholder="Search categories…" /></div>{loading ? <LoadingState label="Loading categories…" /> : filtered.length ? <div className="aw-category-list">{filtered.map((category) => {
        const count = products.filter((product) => (product.category?._id || product.category) === category._id).length;
        return <article className="aw-category-item" key={category._id}>{category.image ? <img src={category.image} alt="" /> : <span className="aw-category-initial">{category.name.charAt(0).toUpperCase()}</span>}<div className="aw-category-copy"><h3>{category.name}</h3><p>{count} {count === 1 ? 'product' : 'products'}</p></div>{deleteId === category._id ? <div className="aw-confirm"><small>Delete category?</small><button className="aw-button aw-button-danger aw-button-small" onClick={remove} disabled={busy || deleting}>{deleting ? 'Deleting…' : 'Delete'}</button><button className="aw-button aw-button-secondary aw-button-small" onClick={() => setDeleteId('')} disabled={busy || deleting}>Keep</button></div> : <div className="aw-row-actions"><button className="aw-button aw-button-secondary aw-button-small" onClick={() => edit(category)} disabled={busy || deleting}>Edit</button><button className="aw-button aw-button-quiet aw-button-small" onClick={() => setDeleteId(category._id)} disabled={busy || deleting || count > 0} title={count > 0 ? 'Move products before deleting this category' : 'Delete category'}>Delete</button></div>}</article>;
      })}</div> : <EmptyState icon="grid" title={categories.length ? 'No matching categories' : 'Make room for your products'} description={categories.length ? 'Try a different category name.' : 'Create your first category using the form.'} />}</section>
    </div>
  </section>;
}

