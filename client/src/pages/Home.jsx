import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/api';
import toast from 'react-hot-toast';
import { ArrowRight, ShoppingBag, Zap, Wrench, CheckCircle, Truck, Tag, ShieldCheck, Search } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import { getProductDiscount, getActivePopup } from '../utils/discounts';
import { resolveProductImage } from '../utils/productImages';

const KNOWN_ASSETS = new Set([
    '/assets/hero_panel.jpg',
    '/assets/cat_electrical.jpg',
    '/assets/prod_led_panel.jpg',
    '/assets/prod_copper_wire.jpg',
    '/assets/prod_isolator_mcb.jpg',
    '/assets/prod_water_tank.jpg',
    '/assets/prod_cpvc_pipe.jpg',
    '/assets/prod_brass_tap.jpg',
    '/assets/prod_float_valve.jpg',
    '/assets/prod_gi_elbow.jpg'
]);

const Home = ({ onCartUpdate }) => {
    const [products, setProducts] = useState([]);
    const [discounts, setDiscounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [homeTab, setHomeTab] = useState('all');
    const [searchText, setSearchText] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            api.get('/products'),
            api.get('/discounts').catch(() => ({ data: [] }))
        ])
            .then(([prodRes, discRes]) => {
                setProducts(prodRes.data || []);
                setDiscounts(discRes.data || []);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const handleAddToCart = async (productId) => {
        try {
            await api.post('/cart', { productId, quantity: 1 });
            toast.success('Added to basket');
            if (onCartUpdate) onCartUpdate(true);
        } catch {
            toast.error('Failed to add to basket');
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchText.trim()) {
            navigate(`/products`);
        }
    };

    const electricalCount = products.filter(p => p.category === 'electrical').length;
    const plumbingCount = products.filter(p => p.category === 'plumbing').length;
    const activeOffer = getActivePopup(discounts);

    // Prioritize products with unique real studio photos, filtered by selected tab
    const visibleProducts = products
        .filter(p => homeTab === 'all' || p.category === homeTab)
        .filter(p => !searchText.trim() || p.name.toLowerCase().includes(searchText.trim().toLowerCase()))
        .sort((a, b) => (KNOWN_ASSETS.has(b.image) ? 1 : 0) - (KNOWN_ASSETS.has(a.image) ? 1 : 0))
        .slice(0, 8);

    return (
        <div className="page-container">

            {/* ── Rich Storefront Hero ────────── */}
            <section className="home-hero-pro">
                <div className="home-hero-pro-content">
                    <div className="store-banner-pills">
                        <span className="hero-pro-badge">Srilaxmi Electrical &amp; Engineering · Kaltakunta</span>
                        {activeOffer && activeOffer.extraDiscount > 0 && (
                            <span className="offer-live-pill">
                                <Tag size={12} /> {activeOffer.popupTitle || `Extra ${activeOffer.extraDiscount}% OFF`}
                            </span>
                        )}
                    </div>

                    <h1>Everything for Wiring, Switchgear &amp; <em>Plumbing</em></h1>
                    <p>
                        Genuine ISI-marked copper wires, modular switches, MCBs, water tanks, and CPVC pipes —
                        ready for same-day local dispatch.
                    </p>

                    <form className="hero-search-bar" onSubmit={handleSearchSubmit}>
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search wires, MCBs, pipes, taps, fans…"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />
                        <Link to="/products" className="btn btn-accent btn-sm">
                            All {products.length} items <ArrowRight size={14} />
                        </Link>
                    </form>

                    <div className="hero-dept-row">
                        <Link to="/products?category=electrical" className="hero-dept-pill">
                            <Zap size={15} /> Electrical ({electricalCount})
                        </Link>
                        <Link to="/products?category=plumbing" className="hero-dept-pill plumbing">
                            <Wrench size={15} /> Plumbing ({plumbingCount})
                        </Link>
                        <Link to="/enquiry" className="hero-dept-pill outline">
                            Request Bulk Quote
                        </Link>
                    </div>
                </div>

                <div className="home-hero-pro-visual">
                    <TiltCard className="hero-pro-card" maxTilt={6}>
                        <img src="/assets/hero_panel.jpg" alt="Electrical distribution board" />
                        <div className="hero-pro-caption">
                            <strong>ISI Certified Stock</strong>
                            <span>Wholesale &amp; Retail · Est. 2014</span>
                        </div>
                    </TiltCard>
                </div>
            </section>

            {/* ── Live Interactive Product Grid ── */}
            <section style={{ marginBottom: '48px' }}>
                <div className="products-header" style={{ marginBottom: '20px' }}>
                    <div>
                        <p className="section-label" style={{ marginBottom: '4px' }}>In stock now</p>
                        <h2 className="section-title" style={{ marginBottom: 0 }}>Popular <em>Products</em></h2>
                    </div>

                    <div className="filter-tabs">
                        <button className={`filter-tab ${homeTab === 'all' ? 'active' : ''}`} onClick={() => setHomeTab('all')}>All</button>
                        <button className={`filter-tab ${homeTab === 'electrical' ? 'active' : ''}`} onClick={() => setHomeTab('electrical')}>Electrical</button>
                        <button className={`filter-tab ${homeTab === 'plumbing' ? 'active' : ''}`} onClick={() => setHomeTab('plumbing')}>Plumbing</button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading" style={{ padding: '48px 0' }}>
                        <div className="spinner" />
                        <p>Loading catalog…</p>
                    </div>
                ) : (
                    <div className="products-grid">
                        {visibleProducts.map((product) => {
                            const { pct, finalPrice } = getProductDiscount(product, discounts);
                            return (
                                <TiltCard className="product-card" key={product._id}>
                                    <div className="image-wrapper">
                                        {pct > 0 && (
                                            <span style={{ position: 'absolute', top: 10, left: 10, zIndex: 3, background: '#dc2626', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '3px 8px', borderRadius: '6px' }}>
                                                -{pct}% OFF
                                            </span>
                                        )}
                                        <img
                                            src={resolveProductImage(product)}
                                            alt={product.name}
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="card-body">
                                        <span className={`category-tag tag-${product.category}`}>{product.category}</span>
                                        <h3>{product.name}</h3>
                                        <div className="card-footer">
                                            <div className="price">
                                                ₹{finalPrice.toLocaleString('en-IN')}
                                                {pct > 0 && (
                                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '6px', fontWeight: 400 }}>
                                                        ₹{product.price.toLocaleString('en-IN')}
                                                    </span>
                                                )}
                                            </div>
                                            <button
                                                className="buy-btn"
                                                onClick={() => handleAddToCart(product._id)}
                                                disabled={product.stock <= 0}
                                            >
                                                <ShoppingBag size={14} strokeWidth={1.5} />
                                                {product.stock <= 0 ? 'Out' : 'Add'}
                                            </button>
                                        </div>
                                    </div>
                                </TiltCard>
                            );
                        })}
                    </div>
                )}

                <div style={{ textAlign: 'center', marginTop: '28px' }}>
                    <Link to="/products" className="btn btn-primary">
                        Explore all {products.length} products <ArrowRight size={16} />
                    </Link>
                </div>
            </section>

            {/* ── Compact Trust Strip ────────── */}
            <section className="trust-strip">
                <div><CheckCircle size={18} /> <span>100% Genuine ISI Stock</span></div>
                <div><Tag size={18} /> <span>Wholesale &amp; Retail Rates</span></div>
                <div><Truck size={18} /> <span>Same-Day Kaltakunta Delivery</span></div>
                <div><ShieldCheck size={18} /> <span>Cash on Delivery &amp; GST Invoice</span></div>
            </section>

        </div>
    );
};

export default Home;
