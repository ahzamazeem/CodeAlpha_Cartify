import { Fragment, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { AdminHeading, AdminIcon, EmptyState, LoadingState, Notice, SearchField, StatusBadge, dateLabel, listData, money } from './AdminUI';

const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export default function ManageOrders() {
  const [params] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(params.get('order') || '');
  const [drafts, setDrafts] = useState({});
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const mutationPending = useRef(false);
  const load = async () => {
    setLoading(true); setError('');
    try { setOrders(listData(await api.get('/orders')).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))); setDrafts({}); }
    catch (err) { setError(err.response?.data?.message || 'Could not load orders. Please try again.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const update = async (order) => {
    if (mutationPending.current) return;
    const orderStatus = drafts[order._id];
    if (!orderStatus || orderStatus === order.orderStatus) return;
    mutationPending.current = true;
    setBusy(order._id); setError(''); setMessage('');
    try {
      const response = await api.put(`/orders/${order._id}/status`, { orderStatus });
      setOrders((current) => current.map((item) => item._id === order._id ? { ...item, ...response.data, user: item.user } : item));
      setDrafts((current) => ({ ...current, [order._id]: '' }));
      setMessage(`Order #${order._id.slice(-7).toUpperCase()} is now ${orderStatus.toLowerCase()}.`);
    } catch (err) { setError(err.response?.data?.message || 'Could not update this order. Please refresh and try again.'); }
    finally { mutationPending.current = false; setBusy(''); }
  };
  const filtered = orders.filter((order) => (!status || order.orderStatus === status) && `${order._id} ${order.user?.name || ''} ${order.user?.email || ''}`.toLowerCase().includes(query.toLowerCase()));

  return <section><AdminHeading eyebrow="SALES & FULFILMENT" title="Orders" description="From the first purchase to the final delivery."><button className="aw-button aw-button-secondary" disabled={loading || Boolean(busy)} onClick={load}><AdminIcon name="refresh" />Refresh orders</button></AdminHeading><Notice error={error} message={message} />
    <section className="aw-panel"><div className="aw-filter-tabs" aria-label="Filter orders by status">{['', ...statuses].map((value) => <button key={value || 'all'} className={status === value ? 'is-active' : ''} onClick={() => setStatus(value)}>{value || 'All orders'}<span>{value ? orders.filter((order) => order.orderStatus === value).length : orders.length}</span></button>)}</div><div className="aw-toolbar"><SearchField value={query} onChange={setQuery} placeholder="Search order ID, customer or email…" /><span className="aw-toolbar-note">{filtered.length} orders</span></div>
      {loading ? <LoadingState label="Loading orders…" /> : filtered.length ? <div className="aw-table-scroll"><table className="aw-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Details</th></tr></thead><tbody>{filtered.map((order) => <Fragment key={order._id}><tr className={selected === order._id ? 'aw-selected-row' : ''}><td><strong>#{order._id.slice(-7).toUpperCase()}</strong><small>{dateLabel(order.createdAt)}</small></td><td><strong>{order.user?.name || 'Customer'}</strong><small>{order.user?.email || 'Account unavailable'}</small></td><td className="aw-nowrap"><strong>{money(order.totalPrice)}</strong><small>{order.orderItems?.reduce((count, item) => count + item.quantity, 0) || 0} items</small></td><td><span className={`aw-status ${order.isPaid ? 'aw-status-delivered' : 'aw-status-pending'}`}>{order.isPaid ? 'Paid' : 'Unpaid'}</span><small>{order.paymentMethod === 'COD' ? 'Cash on delivery' : order.paymentMethod}</small></td><td><StatusBadge status={order.orderStatus} /></td><td><button className="aw-button aw-button-secondary aw-button-small" aria-expanded={selected === order._id} onClick={() => setSelected(selected === order._id ? '' : order._id)}>{selected === order._id ? 'Close' : 'View order'}</button></td></tr>
      {selected === order._id && <tr><td colSpan="6" className="aw-order-detail-cell"><div className="aw-order-details"><div><h3>Order items</h3><div className="aw-order-lines">{order.orderItems?.map((item, index) => <div className="aw-order-line" key={item._id || index}>{item.image ? <img src={item.image} alt="" /> : <span className="aw-product-placeholder"><AdminIcon name="box" /></span>}<div><strong>{item.name || 'Product'}</strong><small>{item.quantity} × {money(item.price)}</small></div><strong>{money(item.quantity * item.price)}</strong></div>)}</div><div className="aw-order-totals"><span>Subtotal<strong>{money(order.itemsPrice)}</strong></span><span>Delivery<strong>{money(order.shippingPrice)}</strong></span><span>Total<strong>{money(order.totalPrice)}</strong></span></div></div><div><h3>Delivery details</h3><address><strong>{order.user?.name || 'Customer'}</strong>{order.shippingAddress?.street}<br />{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}<br /><a href={`tel:${order.shippingAddress?.phone || ''}`}>{order.shippingAddress?.phone || 'No phone provided'}</a></address><h3>Fulfilment</h3>{['Delivered', 'Cancelled'].includes(order.orderStatus) ? <p className="aw-detail-note">This order is {order.orderStatus.toLowerCase()} and cannot be changed.</p> : <><label className="aw-field">Order status<select value={drafts[order._id] || order.orderStatus} disabled={Boolean(busy)} onChange={(event) => setDrafts((current) => ({ ...current, [order._id]: event.target.value }))}>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label>{drafts[order._id] === 'Cancelled' && <p className="aw-detail-note">Cancelling restores reserved stock. This action cannot be undone.</p>}{drafts[order._id] === 'Delivered' && <p className="aw-detail-note">Confirm delivery and collection of the cash payment before saving.</p>}<button className="aw-button aw-button-primary" disabled={Boolean(busy) || !drafts[order._id] || drafts[order._id] === order.orderStatus} onClick={() => update(order)}>{busy === order._id ? 'Updating…' : 'Save status'}</button></>}</div></div></td></tr>}</Fragment>)}</tbody></table></div> : <EmptyState icon="orders" title={orders.length ? 'No matching orders' : 'No orders yet'} description={orders.length ? 'Try another search or select a different status.' : 'Customer orders and delivery details will appear here.'} />}
    </section>
  </section>;
}

