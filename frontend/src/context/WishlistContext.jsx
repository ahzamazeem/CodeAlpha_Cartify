import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from './useAuth';
const WishlistContext = createContext(null);
const normalize = data => (data?.data?.products || data?.products || []).filter(Boolean);
export function WishlistProvider({ children }) {
  const { token, role } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const activeToken = useRef(token);
  activeToken.current = token;
  const version = useRef(0);
  const lock = useRef(false);
  const inFlight = useRef(null);
  const refreshWishlist = useCallback(async () => {
    if (!token || role !== 'customer') { setProducts([]); return []; }
    if (inFlight.current?.token === token) return inFlight.current.promise;
    const request = ++version.current;
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      const next = normalize(data);
      if (activeToken.current === token && version.current === request) { setProducts(next); setError(''); }
      return next;
    } catch (err) {
      if (activeToken.current === token && version.current === request) setError(err.response?.data?.message || 'Could not load saved items.');
      throw err;
    } finally { if (activeToken.current === token && version.current === request) setLoading(false); }
  }, [token, role]);
  useEffect(() => {
    setProducts([]); setError(''); setLoading(false);
    refreshWishlist().catch(() => {});
  }, [refreshWishlist]);
  const toggleWishlist = async id => {
    if (!token || role !== 'customer') throw new Error('Please sign in to save items.');
    if (lock.current) throw new Error('Please wait for your wishlist to finish updating.');
    lock.current = true; setBusy(true); setError(''); ++version.current;
    try {
      inFlight.current = { token, promise: api.post('/wishlist', { productId: id }).then(result => normalize(result.data)) };
      const next = await inFlight.current.promise;
      if (activeToken.current === token) { ++version.current; setProducts(next); }
      return next;
    } catch (err) {
      if (activeToken.current === token) setError(err.response?.data?.message || 'Could not update saved items.');
      throw err;
    } finally {
      lock.current = false; inFlight.current = null;
      if (activeToken.current === token) { setBusy(false); setLoading(false); }
    }
  };
  const isSaved = id => products.some(product => (product._id || product) === id);
  return <WishlistContext.Provider value={{ products, loading, busy, error, isSaved, toggleWishlist, refreshWishlist }}>{children}</WishlistContext.Provider>;
}
export function useWishlist() { return useContext(WishlistContext); }
