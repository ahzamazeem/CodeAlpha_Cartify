import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProtectedRoute from './components/ProtectedRoute';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CatalogProvider } from './context/CatalogContext';
import { useAuth } from './context/useAuth';
import Home from './pages/customer/Home';
import About from './pages/customer/About';
import Contact from './pages/customer/Contact';
import Product from './pages/customer/Product';
import ProductDetails from './pages/customer/ProductDetails';
import Checkout from './pages/customer/Checkout';
import Cart from './pages/customer/Cart';
import NotFound from './pages/customer/NotFound';
import Wishlist from './pages/customer/Wishlist';
import MyOrders from './pages/customer/MyOrders';
import Profile from './pages/customer/Profile';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageCategories = lazy(() => import('./pages/admin/ManageCategories'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers'));

function StoreLayout() {
  const { role, token, initializing } = useAuth();
  const { pathname } = useLocation();
  const standaloneAuthPage = ['/login', '/register'].includes(pathname);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (initializing) return <div className="session-loading" role="status">Loading your account…</div>;
  if (token && role === 'admin') return <Navigate to="/admin" replace />;
  return <CatalogProvider><CartProvider key={token || 'guest'}><WishlistProvider><div className={`app-shell storefront-shell${standaloneAuthPage ? ' auth-shell' : ''}`}>{!standaloneAuthPage && <><a className="skip-link" href="#store-content">Skip to content</a><Navbar /></>}<div id="store-content" className="app-main"><Outlet /></div>{!standaloneAuthPage && <><Footer /><CartDrawer /></>}</div></WishlistProvider></CartProvider></CatalogProvider>;
}
export default function App() {
  return <BrowserRouter><Suspense fallback={<div className="session-loading" role="status">Loading workspace…</div>}><Routes>
    <Route path="/admin/login" element={<Login adminPortal />} />
    <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminLayout /></ProtectedRoute>}>
      <Route index element={<AdminDashboard />} />
      <Route path="products" element={<ManageProducts />} />
      <Route path="categories" element={<ManageCategories />} />
      <Route path="orders" element={<ManageOrders />} />
      <Route path="users" element={<ManageUsers />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Route>
    <Route element={<StoreLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/products" element={<Product />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<ProtectedRoute allowedRole="customer"><Checkout /></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute allowedRole="customer"><Wishlist /></ProtectedRoute>} />
      <Route path="/my-orders" element={<ProtectedRoute allowedRole="customer"><MyOrders /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute allowedRole="customer"><Profile /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes></Suspense></BrowserRouter>;
}
