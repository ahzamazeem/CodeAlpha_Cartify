import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
export default function ProtectedRoute({ children, allowedRole }) {
  const { token, role, initializing } = useAuth();
  const location = useLocation();
  if (initializing) return <div className="session-loading" role="status">Loading your account…</div>;
  if (!token) return <Navigate to={allowedRole === 'admin' ? '/admin/login' : '/login'} replace state={{ from: location }} />;
  if (allowedRole && role !== allowedRole) return <Navigate to={role === 'admin' ? '/admin' : '/'} replace />;
  return children;
}
