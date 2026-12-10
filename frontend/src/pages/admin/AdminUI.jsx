export const money = (value) => `Rs. ${Number(value || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`;
export const dateLabel = (value) => value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const listData = (response) => Array.isArray(response.data) ? response.data : response.data?.data || [];

const paths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="11" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="18" width="7" height="3" rx="1" /></>,
  box: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v10l9 4 9-4V8M12 13v9M7 5.8l9 5" />,
  orders: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 3h6v4H9zM9 11h6M9 15h6" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 5" /></>,
  bag: <path d="M5 7h14l1 14H4L5 7ZM9 8V6a3 3 0 0 1 6 0v2" />,
  store: <path d="M4 10v11h16V10M3 10l2-7h14l2 7M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 21v-7h6v7" />,
  shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></>,
  logout: <path d="M10 4H4v16h6M9 12h12m-4-4 4 4-4 4" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  revenue: <><rect x="3" y="6" width="18" height="13" rx="2" /><circle cx="12" cy="12.5" r="3" /><path d="M7 3h10" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  warning: <path d="m12 3 10 18H2L12 3ZM12 9v5M12 17h.01" />,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6 7a7 7 0 0 1 12-2l2 3M4 16l2 3a7 7 0 0 0 12-2" /></>,
};

export function AdminIcon({ name, className = '' }) {
  return <svg className={`aw-icon ${className}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.box}</svg>;
}
export function AdminHeading({ eyebrow, title, description, children }) {
  return <div className="aw-page-heading"><div><p className="aw-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{children && <div className="aw-heading-actions">{children}</div>}</div>;
}
export function Notice({ error, message }) {
  return <>{error && <div className="aw-notice aw-notice-error" role="alert">{error}</div>}{message && <div className="aw-notice aw-notice-success" role="status">{message}</div>}</>;
}
export function EmptyState({ icon = 'box', title, description, children }) {
  return <div className="aw-empty"><span><AdminIcon name={icon} /></span><h3>{title}</h3><p>{description}</p>{children}</div>;
}
export function LoadingState({ label = 'Loading your store…' }) {
  return <div className="aw-loading" role="status"><span className="aw-spinner" />{label}</div>;
}
export function StatusBadge({ status }) {
  return <span className={`aw-status aw-status-${status?.toLowerCase()}`}>{status || 'Pending'}</span>;
}
export function SearchField({ value, onChange, placeholder }) {
  return <label className="aw-search"><AdminIcon name="search" /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} type="search" /></label>;
}

