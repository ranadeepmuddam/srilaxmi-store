import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Menu, X, LogOut } from 'lucide-react';

const Header = ({ cartCount, onCartOpen }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (path) => location.pathname === path ? 'active' : '';

    const handleLogout = () => {
        logout();
        setMobileOpen(false);
    };

    return (
        <header className="header">
            <div className="header-inner">
                <Link to="/" className="header-logo">
                    <div className="logo-mark">SL</div>
                    <div className="wordmark">
                        <h1>Srilaxmi Electrical</h1>
                        <span>&amp; Engineering · Kaltakunta</span>
                    </div>
                </Link>

                <button
                    className="mobile-menu-btn"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label="Toggle menu"
                >
                    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                <nav className={`header-nav ${mobileOpen ? 'mobile-open' : ''}`}>
                    <Link to="/"         className={isActive('/')}         onClick={() => setMobileOpen(false)}>Home</Link>
                    <Link to="/products" className={isActive('/products')} onClick={() => setMobileOpen(false)}>Products</Link>
                    <Link to="/orders"   className={isActive('/orders')}   onClick={() => setMobileOpen(false)}>My orders</Link>
                    <Link to="/enquiry"  className={isActive('/enquiry')}  onClick={() => setMobileOpen(false)}>Enquiry</Link>
                    <Link to="/about"    className={isActive('/about')}    onClick={() => setMobileOpen(false)}>About</Link>
                    <Link to="/career"   className={isActive('/career')}   onClick={() => setMobileOpen(false)}>Career</Link>

                    {user?.role === 'admin' && (
                        <Link to="/admin" className={isActive('/admin')} onClick={() => setMobileOpen(false)}>Admin</Link>
                    )}

                    <button
                        className="cart-btn"
                        onClick={() => { onCartOpen(); setMobileOpen(false); }}
                        aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
                    >
                        <ShoppingBag size={16} strokeWidth={1.75} />
                        <span>Cart</span>
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </button>

                    <button className="logout-btn" onClick={handleLogout}>
                        <LogOut size={15} strokeWidth={1.75} />
                        Sign out
                    </button>
                </nav>
            </div>
        </header>
    );
};

export default Header;
