import { useEffect, useState } from 'react';
import api from '../../services/api';
import { AdminHeading, AdminIcon, EmptyState, LoadingState, Notice, SearchField, dateLabel, listData } from './AdminUI';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true); setError('');
    try { setUsers(listData(await api.get('/users')).filter((user) => user.role !== 'admin')); }
    catch (err) { setError(err.response?.data?.message || 'Could not load customers. Please try again.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const filtered = users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()));
  return <section><AdminHeading eyebrow="YOUR COMMUNITY" title="Customers" description="Get to know the people who shop with you."><button className="aw-button aw-button-secondary" disabled={loading} onClick={load}><AdminIcon name="refresh" />Refresh</button></AdminHeading><Notice error={error} /><section className="aw-panel"><div className="aw-panel-heading"><div><h2>Customer directory <span className="aw-counter">{users.length}</span></h2><p>Registered customer accounts in your store.</p></div></div><div className="aw-toolbar"><SearchField value={query} onChange={setQuery} placeholder="Search customers by name or email…" /></div>{loading ? <LoadingState label="Loading customers…" /> : filtered.length ? <div className="aw-table-scroll"><table className="aw-table"><thead><tr><th>Customer</th><th>Email address</th><th>Account</th><th>Joined</th></tr></thead><tbody>{filtered.map((user) => <tr key={user._id}><td><div className="aw-customer-cell"><span className="aw-avatar">{user.name?.charAt(0)?.toUpperCase() || 'C'}</span><div><strong>{user.name}</strong><small>#{user._id.slice(-8).toUpperCase()}</small></div></div></td><td>{user.email}</td><td><span className="aw-status aw-status-delivered">Customer</span></td><td>{dateLabel(user.createdAt)}</td></tr>)}</tbody></table></div> : <EmptyState icon="users" title={users.length ? 'No matching customers' : 'Your community starts here'} description={users.length ? 'Try searching for a different name or email.' : 'Customers will appear here when they create an account.'} />}<div className="aw-table-footer">{filtered.length} of {users.length} customers</div></section></section>;
}

