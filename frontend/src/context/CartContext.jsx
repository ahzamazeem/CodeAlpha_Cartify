import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from './useAuth';
const CartContext = createContext(null);
const emptyCart = { items: [], totalPrice: 0 };
export function CartProvider({ children }) {
  const { token, role } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const activeToken = useRef(token); activeToken.current = token;
  const mutationLock = useRef(false);
  const mutationInFlight = useRef(null);
  const requestVersion = useRef(0);
  const refreshCart = useCallback(async () => {
    if (!token || role !== 'customer') { setCart(emptyCart); return emptyCart; }
    if (mutationInFlight.current) return mutationInFlight.current;
    const version = ++requestVersion.current; setLoading(true);
    try {
      const { data } = await api.get('/cart');
      if (activeToken.current === token && version === requestVersion.current) { setCart(data); setError(''); }
      return data;
    } catch (err) {
      if (activeToken.current === token) setError(err.response?.data?.message || 'Could not load your bag. Please try again.');
      throw err;
    } finally { if (activeToken.current === token && version === requestVersion.current) setLoading(false); }
  }, [token, role]);
  useEffect(() => { setCart(emptyCart); setError(''); setLoading(false); refreshCart().catch(() => {}); }, [refreshCart]);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const openCart = useCallback(() => { setIsOpen(true); refreshCart().catch(() => {}); }, [refreshCart]);
  const mutate = async (method, path, data) => {
    if (!token) throw new Error('Please sign in to add items to your bag.');
    if (mutationLock.current) throw new Error('Please wait for your bag to finish updating.');
    mutationLock.current = true; setBusy(true); setError(''); ++requestVersion.current;
    try {
      mutationInFlight.current = api.request({ method, url: path, data }).then(result => result.data);
      const updatedCart = await mutationInFlight.current;
      ++requestVersion.current;
      if (activeToken.current === token) setCart(updatedCart);
      return updatedCart;
    } catch (err) { if (activeToken.current === token) setError(err.response?.data?.message || 'Your bag could not be updated. Try again.'); throw err; }
    finally { mutationLock.current = false; mutationInFlight.current = null; setBusy(false); setLoading(false); }
  };
  const addItem = async (productId, quantity = 1, reveal = true) => {
    const data = await mutate('post', '/cart', { productId, quantity });
    if (reveal && activeToken.current === token) setIsOpen(true); return data;
  };
  const items = cart.items || [];
  const subtotal = items.reduce((sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity), 0);
  return <CartContext.Provider value={{ items, cart, subtotal, itemCount: items.reduce((sum, item) => sum + Number(item.quantity), 0), isOpen, openCart, closeCart, loading, busy, error, refreshCart, addItem, updateQuantity: (productId, quantity) => mutate('put', '/cart', { productId, quantity }), removeItem: productId => mutate('delete', `/cart/${productId}`) }}>{children}</CartContext.Provider>;
}
export function useCart() { return useContext(CartContext); }
