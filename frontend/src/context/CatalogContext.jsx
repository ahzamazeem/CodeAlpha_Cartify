import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';

const CatalogContext = createContext(null);
const list = response => Array.isArray(response.data) ? response.data : response.data?.data || [];

export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState({ products: [], categories: [], loading: true, error: '', refreshing: false });
  const request = useRef(0);
  const refresh = useCallback(async () => {
    const version = ++request.current;
    setCatalog(current => ({ ...current, refreshing: true }));
    try {
      const [products, categories] = await Promise.all([api.get('/products'), api.get('/categories')]);
      const liveProducts = list(products);
      const liveCategories = list(categories);
      if (version === request.current) setCatalog({ products: liveProducts, categories: liveCategories, loading: false, refreshing: false, error: '' });
    } catch {
      if (version === request.current) setCatalog(current => ({ ...current, loading: false, refreshing: false, error: 'The collection could not be updated. Please try again.' }));
    }
  }, []);
  useEffect(() => {
    refresh();
    const visibleRefresh = () => { if (document.visibilityState === 'visible') refresh(); };
    const timer = window.setInterval(visibleRefresh, 60000);
    window.addEventListener('focus', visibleRefresh);
    document.addEventListener('visibilitychange', visibleRefresh);
    return () => { request.current++; clearInterval(timer); window.removeEventListener('focus', visibleRefresh); document.removeEventListener('visibilitychange', visibleRefresh); };
  }, [refresh]);
  return <CatalogContext.Provider value={{ ...catalog, refresh }}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used inside CatalogProvider');
  return context;
}
