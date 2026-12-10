import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import './MyOrders.css';

const statusSteps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
const filters = ['All orders', 'In progress', 'Delivered', 'Cancelled'];
const money = value => `Rs. ${Number(value || 0).toLocaleString('en-PK')}`;
const date = value => value && !Number.isNaN(new Date(value).getTime())
  ? new Date(value).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

function OrderImage({ item }) {
  const [failed, setFailed] = useState(false);
  return item.image && !failed ? <img src={item.image} alt={item.name || 'Ordered item'} loading="lazy" onError={() => setFailed(true)} />
    : <span className="order-image-placeholder" aria-label="Product image unavailable"><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span></span>;
}

export default function MyOrders() {
  const { token } = useAuth();
  const [orderState, setOrderState] = useState({ token: null, items: [] });
  const orders = useMemo(() => orderState.token === token ? orderState.items : [], [orderState, token]);
  const [filter, setFilter] = useState('All orders');
  const [search, setSearch] = useState('');
  const [expandedOrder, setExpandedOrder] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const loading = refreshing || orderState.token !== token;
  const [error, setError] = useState('');
  const requestVersion = useRef(0);
  const location = useLocation();
  const load = useCallback(async () => {
    const version = ++requestVersion.current;
    try {
      const { data } = await api.get('/orders/myorders');
      if (version === requestVersion.current) {
        setOrderState({ token, items: Array.isArray(data) ? data.filter(order => order?._id) : [] });
        setError('');
      }
    } catch (err) {
      if (version === requestVersion.current) {
        setOrderState(current => current.token === token ? current : { token, items: [] });
        setError(err.response?.data?.message || 'We could not load your orders. Please try again.');
      }
    } finally {
      if (version === requestVersion.current) setRefreshing(false);
    }
  }, [token]);
  // State updates in load happen after the network request settles.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { load(); return () => { requestVersion.current += 1; }; }, [load]);
  const refresh = () => { setRefreshing(true); setError(''); load(); };

  const sortedOrders = useMemo(() => [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [orders]);
  const filteredOrders = useMemo(() => sortedOrders.filter(order => {
    const statusMatch = filter === 'All orders' || (filter === 'In progress' ? !['Delivered', 'Cancelled'].includes(order.orderStatus) : order.orderStatus === filter);
    const query = search.trim().replace(/^#/, '').toLowerCase();
    const searchMatch = !query || String(order._id).toLowerCase().includes(query) || order.orderItems?.some(item => item?.name?.toLowerCase().includes(query));
    return statusMatch && searchMatch;
  }), [sortedOrders, filter, search]);
  const activeCount = orders.filter(order => !['Delivered', 'Cancelled'].includes(order.orderStatus)).length;
  const deliveredOrders = orders.filter(order => order.orderStatus === 'Delivered');
  const deliveredValue = deliveredOrders.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0);
  const firstLoad = loading && !orders.length;
  const summary = [
    { label: 'Total orders', value: orders.length, icon: 'receipt_long', color: 'teal' },
    { label: 'In progress', value: activeCount, icon: 'local_shipping', color: 'amber' },
    { label: 'Delivered', value: deliveredOrders.length, icon: 'task_alt', color: 'green' },
    { label: 'Delivered value', value: money(deliveredValue), icon: 'payments', color: 'teal' },
  ];

  return <main className="my-orders-page"><div className="container my-orders-container">
    <header className="orders-page-heading"><div><p className="orders-eyebrow">YOUR CARTIFY ACCOUNT</p><h1>Good things are on their way.</h1><p>Every order, every update. Follow your favourites from our store to your door.</p></div><Link to="/products" className="orders-shop-link"><span className="material-symbols-outlined" aria-hidden="true">storefront</span>Continue shopping</Link></header>
    {location.state?.message && <div className="orders-success" role="status"><span className="material-symbols-outlined" aria-hidden="true">check_circle</span>{location.state.message}</div>}
    <section className="orders-summary-grid" aria-label="Order summary">{summary.map(item => <article className="orders-summary-card" key={item.label}><span className={`orders-summary-icon icon-${item.color}`}><span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span></span><div><span>{item.label}</span><strong>{firstLoad ? '—' : item.value}</strong></div></article>)}</section>

    <section className="orders-list-section"><div className="orders-list-heading"><div><p className="orders-eyebrow">ORDER HISTORY</p><h2>My orders</h2></div><div className="orders-list-tools"><label className="orders-search"><span className="material-symbols-outlined" aria-hidden="true">search</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search order or item" aria-label="Search order number or product name" /></label><button type="button" className="orders-refresh" onClick={refresh} disabled={loading} aria-label="Refresh order statuses"><span className="material-symbols-outlined" aria-hidden="true">refresh</span><span>{loading ? 'Updating…' : 'Refresh'}</span></button></div></div>
      <div className="orders-filter-bar" aria-label="Filter orders">{filters.map(item => <button type="button" key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}{item === 'All orders' && <span>{orders.length}</span>}</button>)}</div>
      {error && <div className="orders-error" role="alert"><span>{error}</span><button type="button" onClick={refresh}>Try again</button></div>}
      {loading ? <div className="orders-loading" role="status" aria-label="Loading your orders">{[1, 2].map(item => <div key={item} aria-hidden="true" />)}</div>
        : filteredOrders.length ? <div className="orders-card-list">{filteredOrders.map(order => {
          const status = order.orderStatus || 'Pending';
          const currentStep = statusSteps.indexOf(status);
          const isExpanded = expandedOrder === order._id;
          const orderItems = (order.orderItems || []).filter(Boolean);
          const paymentMethod = !order.paymentMethod || order.paymentMethod === 'COD' ? 'Cash on delivery' : order.paymentMethod;
          return <article className="order-card" key={order._id}>
            <div className="order-card-top"><div className="order-number-block"><span>Order number</span><strong>#{String(order._id).slice(-8).toUpperCase()}</strong></div><div className="order-date-block"><span>Placed on</span><strong>{date(order.createdAt)}</strong></div><span className={`order-status status-${status.toLowerCase()}`}><i aria-hidden="true" />{status}</span></div>
            {status === 'Cancelled' ? <div className="order-cancelled-note"><span className="material-symbols-outlined" aria-hidden="true">info</span>This order was cancelled.</div>
              : <ol className="order-progress" aria-label="Order progress">{statusSteps.map((step, index) => <li className={`order-progress-step ${index <= currentStep ? 'complete' : ''} ${index < currentStep ? 'passed' : ''} ${index === currentStep ? 'current' : ''}`} key={step} aria-current={index === currentStep ? 'step' : undefined}><span className="order-step-dot" aria-hidden="true">{index < currentStep ? <span className="material-symbols-outlined">check</span> : index + 1}</span><span>{step}</span></li>)}</ol>}
            <div className="order-card-content"><div className="order-item-preview">{orderItems.slice(0, 2).map((item, index) => <div className="order-item-mini" key={`${item.product}-${index}`}><OrderImage item={item} /><div><strong>{item.name || 'Ordered item'}</strong><span>Qty {item.quantity}</span></div></div>)}{orderItems.length > 2 && <span className="order-more-items">+{orderItems.length - 2} more</span>}</div><div className="order-total-block"><span>{orderItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0)} items</span><strong>{money(order.totalPrice)}</strong><span>{paymentMethod}</span></div></div>
            {isExpanded && <div className="order-details" id={`order-details-${order._id}`}><div className="order-details-items"><h3>Items in this order</h3>{orderItems.map((item, index) => <div className="order-detail-item" key={`${item.product}-${index}`}><OrderImage item={item} /><div className="order-detail-name"><strong>{item.name || 'Ordered item'}</strong><span>Quantity: {item.quantity}</span></div><strong>{money(Number(item.price || 0) * Number(item.quantity || 0))}</strong></div>)}</div><div className="order-details-side"><div><h3>Delivery address</h3><address>{order.shippingAddress?.street || 'Address unavailable'}<br />{order.shippingAddress?.city} {order.shippingAddress?.postalCode}<br />{order.shippingAddress?.phone}</address>{order.isDelivered && order.deliveredAt && <p className="order-delivered-date">Delivered {date(order.deliveredAt)}</p>}</div><dl className="order-detail-costs"><div><dt>Items subtotal</dt><dd>{money(order.itemsPrice)}</dd></div><div><dt>Delivery</dt><dd>{Number(order.shippingPrice) ? money(order.shippingPrice) : 'Free'}</dd></div><div className="order-cost-total"><dt>Order total</dt><dd>{money(order.totalPrice)}</dd></div></dl></div></div>}
            <div className="order-card-footer"><span><span className="material-symbols-outlined" aria-hidden="true">{order.isPaid ? 'verified' : 'payments'}</span>{order.isPaid ? 'Paid' : status === 'Cancelled' ? 'No payment due' : 'Pay on delivery'}</span><button type="button" aria-expanded={isExpanded} aria-controls={`order-details-${order._id}`} onClick={() => setExpandedOrder(isExpanded ? '' : order._id)}>{isExpanded ? 'Hide details' : 'View details'}<span className="material-symbols-outlined" aria-hidden="true">{isExpanded ? 'expand_less' : 'expand_more'}</span></button></div>
          </article>;
        })}</div>
          : !error && <div className="orders-empty"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span><h3>{search || filter !== 'All orders' ? 'No matching orders' : 'Your story starts here.'}</h3><p>{search || filter !== 'All orders' ? 'Try another order number, product name or status filter.' : 'Once you place an order, its details and delivery updates will appear here.'}</p>{search || filter !== 'All orders' ? <button type="button" onClick={() => { setSearch(''); setFilter('All orders'); }}>Clear filters</button> : <Link to="/products">Explore the collection<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>}</div>}
    </section>
  </div></main>;
}
