import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/api';
import toast from 'react-hot-toast';
import { Zap, Wrench, Package, ShoppingBag, Maximize2, X, Search, Tag } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import { getProductDiscount, getActivePopup } from '../utils/discounts';
import { resolveProductImage } from '../utils/productImages';

const Products = ({ onCartUpdate }) => {
    const [products, setProducts] = useState([]);
    const [discounts, setDiscounts] = useState([]);
    const [popupDismissed, setPopupDismissed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const category = searchParams.get('category');
        if (category) setActiveFilter(category);
        fetchProducts(category);
        api.get('/discounts').then(res => setDiscounts(res.data || [])).catch(() => {});
    }, [searchParams]);

    const fetchProducts = async (category = null) => {
        try {
            setLoading(true);
            const params = category ? `?category=${category}` : '';
            const res = await api.get(`/products${params}`);
            setProducts(res.data);
        } catch {
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = (category) => {
        setActiveFilter(category);
        fetchProducts(category === 'all' ? null : category);
    };

    const handleBuy = async (productId, e) => {
        if (e) e.stopPropagation();
        try {
            await api.post('/cart', { productId, quantity: 1 });
            toast.success('Added to cart');
            if (onCartUpdate) onCartUpdate();
        } catch {
            toast.error('Failed to add to cart');
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading">
                    <div className="spinner" />
                    <p>Loading products</p>
                </div>
            </div>
        );
    }

    const filteredProducts = products.filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
            p.name.toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q)) ||
            p.category.toLowerCase().includes(q)
        );
    });

    const activePopup = !popupDismissed ? getActivePopup(discounts) : null;

    return (
        <div className="page-container">
            <div className="products-header">
                <h1>Products</h1>
                <div className="products-toolbar">
                    <div className="search-box">
                        <Search size={15} strokeWidth={1.75} />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search wires, MCBs, pipes…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="filter-tabs">
                        <button id="filter-all" className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`} onClick={() => handleFilter('all')}>All</button>
                        <button id="filter-electrical" className={`filter-tab ${activeFilter === 'electrical' ? 'active' : ''}`} onClick={() => handleFilter('electrical')}>Electrical</button>
                        <button id="filter-plumbing" className={`filter-tab ${activeFilter === 'plumbing' ? 'active' : ''}`} onClick={() => handleFilter('plumbing')}>Plumbing</button>
                    </div>
                </div>
            </div>

            {filteredProducts.length === 0 ? (
                <div className="empty-state">
                    <Package size={40} strokeWidth={1.2} />
                    <h3>No products found</h3>
                    <p>Try a different search term or category.</p>
                </div>
            ) : (
                <div className="products-grid">
                    {filteredProducts.map((product) => {
                        const { pct, finalPrice } = getProductDiscount(product, discounts);
                        return (
                            <TiltCard className="product-card" key={product._id} onClick={() => setSelectedProduct(product)}>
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
                                    <span className="inspect-badge" aria-hidden="true">
                                        <Maximize2 size={13} strokeWidth={1.5} /> Inspect
                                    </span>
                                </div>

                                <div className="card-body">
                                    <span className={`category-tag tag-${product.category}`}>{product.category}</span>
                                    <h3>{product.name}</h3>
                                    <p className="description">{product.description}</p>

                                    <div className="card-footer">
                                        <div className="price">
                                            ₹{finalPrice.toLocaleString('en-IN')}
                                            {pct > 0 && (
                                                <span style={{ fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '6px', fontWeight: 400 }}>
                                                    ₹{product.price.toLocaleString('en-IN')}
                                                </span>
                                            )}
                                        </div>
                                        <button className="buy-btn" onClick={(e) => handleBuy(product._id, e)} disabled={product.stock <= 0}>
                                            <ShoppingBag size={14} strokeWidth={1.5} />
                                            {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
                                        </button>
                                    </div>

                                    {product.stock > 0 && product.stock <= 10 && (
                                        <p className="stock-info low">{product.stock} left in stock</p>
                                    )}
                                    {product.stock <= 0 && (
                                        <p className="stock-info out">Out of stock</p>
                                    )}
                                </div>
                            </TiltCard>
                        );
                    })}
                </div>
            )}

            {/* Admin Extra Discount Popup */}
            {activePopup && (
                <div className="modal-overlay" onClick={() => setPopupDismissed(true)}>
                    <div className="modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent)', fontWeight: 700 }}>
                                <Tag size={16} /> {activePopup.popupTitle || 'Special Discount!'}
                            </span>
                            <button className="cart-close" onClick={() => setPopupDismissed(true)} aria-label="Close offer">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body" style={{ textAlign: 'center' }}>
                            {activePopup.extraDiscount > 0 && (
                                <div style={{ fontSize: '34px', fontWeight: 700, color: '#dc2626', marginBottom: '8px' }}>
                                    EXTRA {activePopup.extraDiscount}% OFF
                                </div>
                            )}
                            <p style={{ color: 'var(--text-sec)', fontSize: '14px', marginBottom: '18px' }}>
                                {activePopup.popupMessage || `Applied on ${activePopup.section === 'all' ? 'all products' : activePopup.section + ' items'}.`}
                            </p>
                            <button className="btn btn-accent btn-full" onClick={() => setPopupDismissed(true)}>
                                Shop Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Interactive 3D Product Quick-View Modal */}
            {selectedProduct && (() => {
                const { pct, finalPrice } = getProductDiscount(selectedProduct, discounts);
                return (
                    <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
                        <div className="modal product-quickview" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <span className={`category-tag tag-${selectedProduct.category}`} style={{ marginBottom: 0 }}>
                                    {selectedProduct.category}
                                </span>
                                <button className="cart-close" onClick={() => setSelectedProduct(null)} aria-label="Close quick view">
                                    <X size={16} strokeWidth={1.5} />
                                </button>
                            </div>

                            <div className="modal-body product-quickview-body">
                                <TiltCard className="quickview-image-box" maxTilt={10}>
                                    <img src={resolveProductImage(selectedProduct)} alt={selectedProduct.name} />
                                </TiltCard>

                                <div className="quickview-info">
                                    <h2>{selectedProduct.name}</h2>
                                    <p className="quickview-desc">{selectedProduct.description}</p>
                                    <div className="quickview-meta">
                                        <div className="quickview-price">
                                            ₹{finalPrice.toLocaleString('en-IN')}
                                            {pct > 0 && (
                                                <span style={{ fontSize: '15px', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '8px', fontWeight: 400 }}>
                                                    ₹{selectedProduct.price.toLocaleString('en-IN')}
                                                </span>
                                            )}
                                        </div>
                                        <div className={`stock-info ${selectedProduct.stock <= 0 ? 'out' : selectedProduct.stock <= 10 ? 'low' : ''}`}>
                                            {selectedProduct.stock <= 0 ? 'Out of stock' : `${selectedProduct.stock} units available`}
                                        </div>
                                    </div>
                                    <button
                                        className="btn btn-accent btn-full"
                                        disabled={selectedProduct.stock <= 0}
                                        onClick={(e) => {
                                            handleBuy(selectedProduct._id, e);
                                            setSelectedProduct(null);
                                        }}
                                    >
                                        <ShoppingBag size={16} strokeWidth={1.5} />
                                        {selectedProduct.stock <= 0 ? 'Out of stock' : 'Add to cart'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
};

export default Products;
