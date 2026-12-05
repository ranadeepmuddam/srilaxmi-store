import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import api from './api/api';

// Components
import Header from './components/Header';
import CartSidebar from './components/CartSidebar';
import FloatingCartPopup from './components/FloatingCartPopup';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Products from './pages/Products';
import Enquiry from './pages/Enquiry';
import About from './pages/About';
import Career from './pages/Career';
import AdminDashboard from './pages/AdminDashboard';
import Orders from './pages/Orders';

function App() {
    const { user, loading } = useAuth();
    const [cart, setCart] = useState({ items: [] });
    const [cartOpen, setCartOpen] = useState(false);
    const [lastAddedAt, setLastAddedAt] = useState(0);

    const fetchCart = useCallback(async (fromAdd = false) => {
        if (!user) return;
        try {
            const res = await api.get('/cart');
            setCart(res.data);
            if (fromAdd) setLastAddedAt(Date.now());
        } catch (error) {
            console.error('Failed to fetch cart');
        }
    }, [user]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const handleUpdateQty = async (productId, quantity) => {
        try {
            if (quantity <= 0) {
                const res = await api.delete(`/cart/${productId}`);
                setCart(res.data);
            } else {
                const res = await api.put(`/cart/${productId}`, { quantity });
                setCart(res.data);
            }
        } catch (error) {
            console.error('Failed to update cart');
        }
    };

    const handleRemove = async (productId) => {
        try {
            const res = await api.delete(`/cart/${productId}`);
            setCart(res.data);
        } catch (error) {
            console.error('Failed to remove item');
        }
    };

    const cartCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

    if (loading) {
        return (
            <div className="loading" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
                <p>Loading...</p>
            </div>
        );
    }

    // If not logged in, show only login/register
    if (!user) {
        return (
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    return (
        <div className="app-container">
            <Header
                cartCount={cartCount}
                onCartOpen={() => setCartOpen(true)}
            />

            <CartSidebar
                open={cartOpen}
                onClose={() => setCartOpen(false)}
                cart={cart}
                onUpdateQty={handleUpdateQty}
                onRemove={handleRemove}
            />

            <Routes>
                <Route path="/" element={
                    <ProtectedRoute><Home onCartUpdate={fetchCart} /></ProtectedRoute>
                } />
                <Route path="/products" element={
                    <ProtectedRoute><Products onCartUpdate={() => fetchCart(true)} /></ProtectedRoute>
                } />
                <Route path="/enquiry" element={
                    <ProtectedRoute><Enquiry /></ProtectedRoute>
                } />
                <Route path="/about" element={
                    <ProtectedRoute><About /></ProtectedRoute>
                } />
                <Route path="/career" element={
                    <ProtectedRoute><Career /></ProtectedRoute>
                } />
                <Route path="/orders" element={
                    <ProtectedRoute><Orders /></ProtectedRoute>
                } />
                <Route path="/admin" element={
                    <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
                } />
                <Route path="/login" element={<Navigate to="/" replace />} />
                <Route path="/register" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <FloatingCartPopup
                cart={cart}
                cartCount={cartCount}
                lastAddedAt={lastAddedAt}
                onOpenCart={() => setCartOpen(true)}
            />
        </div>
    );
}

export default App;
