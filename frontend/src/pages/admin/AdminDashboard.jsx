import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import { AdminHeading, AdminIcon, EmptyState, LoadingState, Notice, StatusBadge, dateLabel, listData, money } from './AdminUI';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ products: [], categories: [], orders: [], users: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try {
      const [products, categories, orders, users] = await Promise.all([api.get('/products'), api.get('/categories'), api.get('/orders'), api.get('/users')]);
      setData({ products: listData(products), categories: listData(categories), orders: listData(orders).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), users: listData(users).filter((item) => item.role !== 'admin') });
    } catch (err) { setError(err.response?.data?.message || 'Could not load the dashboard. Please try again.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const revenue = data.orders.filter((order) => order.isPaid && order.orderStatus !== 'Cancelled').reduce((total, order) => total + Number(order.totalPrice || 0), 0);
  const pending = data.orders.filter((order) => ['Pending', 'Processing'].includes(order.orderStatus)).length;
  const lowStock = data.products.filter((product) => product.stock <= 5).sort((a, b) => a.stock - b.stock);
  const cards = [
    { label: 'Collected revenue', value: money(revenue), note: 'Paid orders, excluding cancellations', icon: 'revenue', tone: 'green', link: '/admin/orders' },
    { label: 'Total orders', value: data.orders.length, note: `${pending} awaiting fulfilment`, icon: 'orders', tone: 'blue', link: '/admin/orders' },
    { label: 'Active products', value: data.products.length, note: `${data.categories.length} catalogue categories`, icon: 'box', tone: 'purple', link: '/admin/products' },
    { label: 'Customers', value: data.users.length, note: 'Registered customer accounts', icon: 'users', tone: 'orange', link: '/admin/users' },
  ];
  return <section>
    <AdminHeading eyebrow="YOUR STORE AT A GLANCE" title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}`} description="A little overview of everything happening in your store."><button className="aw-button aw-button-secondary" onClick={load} disabled={loading}><AdminIcon name="refresh" />Refresh</button><Link className="aw-button aw-button-primary" to="/admin/products?new=1"><AdminIcon name="plus" />Add product</Link></AdminHeading>
    <Notice error={error} />
    {loading ? <LoadingState label="Loading store overview…" /> : <>
      <div className="aw-stat-grid">{cards.map((card) => <Link to={card.link} className={`aw-stat aw-stat-${card.tone}`} key={card.label}><div className="aw-stat-top"><span>{card.label}</span><span className="aw-stat-icon"><AdminIcon name={card.icon} /></span></div><strong>{card.value}</strong><small>{card.note}</small></Link>)}</div>
      <div className="aw-dashboard-grid"><section className="aw-panel"><div className="aw-panel-heading"><div><h2>Recent orders</h2><p>Your latest customer purchases</p></div><Link to="/admin/orders" className="aw-text-link">View all</Link></div>{data.orders.length ? <div className="aw-table-scroll"><table className="aw-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{data.orders.slice(0, 6).map((order) => <tr key={order._id}><td><Link to={`/admin/orders?order=${order._id}`} className="aw-text-link">#{order._id.slice(-7).toUpperCase()}</Link><small>{dateLabel(order.createdAt)}</small></td><td>{order.user?.name || 'Customer'}</td><td className="aw-nowrap">{money(order.totalPrice)}</td><td><StatusBadge status={order.orderStatus} /></td></tr>)}</tbody></table></div> : <EmptyState icon="orders" title="Your first order starts here" description="New customer purchases will appear in this overview." />}</section>
      <section className="aw-panel"><div className="aw-panel-heading"><div><h2>Inventory watch</h2><p>Products with 5 units or fewer</p></div><span className="aw-counter">{lowStock.length}</span></div>{lowStock.length ? <div className="aw-inventory-list">{lowStock.slice(0, 5).map((product) => <Link className="aw-inventory-item" to={`/admin/products?search=${encodeURIComponent(product.name)}`} key={product._id}>{product.images?.[0] ? <img src={product.images[0]} alt="" /> : <span className="aw-product-placeholder"><AdminIcon name="box" /></span>}<div><strong>{product.name}</strong><small>{product.category?.name || 'Uncategorised'}</small></div><span className={`aw-status ${product.stock === 0 ? 'aw-status-cancelled' : 'aw-status-pending'}`}>{product.stock === 0 ? 'Sold out' : `${product.stock} left`}</span></Link>)}</div> : <EmptyState icon="shield" title="Stock looks healthy" description="All your products have more than 5 units available." />}</section></div>
      <div className="aw-quick-card"><div className="aw-quick-icon"><AdminIcon name="store" /></div><div><h2>Keep your catalogue fresh</h2><p>Add new arrivals, update stock, and organise collections in a few clicks.</p></div><Link className="aw-button aw-button-secondary" to="/admin/products">Manage catalogue</Link></div>
    </>}
  </section>;
}

