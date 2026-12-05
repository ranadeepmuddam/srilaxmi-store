import { useState, useEffect } from 'react';
import api from '../api/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiFileText, FiUpload, FiDownload, FiPercent } from 'react-icons/fi';
import InvoiceModal from '../components/InvoiceModal';

const SAMPLE_CSV = `name,category,price,stock,description,image
ISI Copper Wire 2.5mm (90m),electrical,2450,25,Flame retardant 90m copper wire roll,/assets/prod_copper_wire.jpg
CPVC Elbow 1 inch,plumbing,45,120,Heavy duty 90 degree CPVC elbow fitting,/assets/prod_cpvc_pipe.jpg`;

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('products');
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [discounts, setDiscounts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Order states
    const [searchQuery, setSearchQuery] = useState('');
    const [viewInvoiceOrder, setViewInvoiceOrder] = useState(null);

    // Product Modal states
    const [showModal, setShowModal] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [form, setForm] = useState({
        name: '', category: 'electrical', price: '', description: '', stock: '', image: null
    });

    // CSV Upload Modal states
    const [showCsvModal, setShowCsvModal] = useState(false);
    const [csvText, setCsvText] = useState('');
    const [csvUploading, setCsvUploading] = useState(false);

    // Section Discount & Extra Discount Popup states
    const [discountSection, setDiscountSection] = useState('electrical');
    const [discountPct, setDiscountPct] = useState(0);
    const [showPopupModal, setShowPopupModal] = useState(false);
    const [popupForm, setPopupForm] = useState({
        section: 'all',
        extraDiscount: 0,
        popupEnabled: false,
        popupTitle: 'Special Offer!',
        popupMessage: 'Extra discount applied automatically at checkout.'
    });

    useEffect(() => {
        if (activeTab === 'products') {
            fetchProducts();
        } else if (activeTab === 'orders') {
            fetchOrders();
        } else if (activeTab === 'customers') {
            fetchCustomers();
        } else if (activeTab === 'discounts') {
            fetchDiscounts();
        }
    }, [activeTab]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch {
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/auth/users');
            setCustomers(res.data);
        } catch {
            toast.error('Failed to load customers');
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await api.get('/orders');
            setOrders(res.data);
        } catch {
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const fetchDiscounts = async () => {
        setLoading(true);
        try {
            const res = await api.get('/discounts');
            setDiscounts(res.data);
            const current = res.data.find(d => d.section === discountSection);
            setDiscountPct(current ? current.percentage : 0);
            const activePopup = res.data.find(d => d.popupEnabled) || res.data.find(d => d.section === 'all');
            if (activePopup) {
                setPopupForm({
                    section: activePopup.section,
                    extraDiscount: activePopup.extraDiscount || 0,
                    popupEnabled: Boolean(activePopup.popupEnabled),
                    popupTitle: activePopup.popupTitle || 'Special Offer!',
                    popupMessage: activePopup.popupMessage || 'Extra discount applied automatically at checkout.'
                });
            }
        } catch {
            toast.error('Failed to load discounts');
        } finally {
            setLoading(false);
        }
    };

    const handleSectionDropdownChange = (sec) => {
        setDiscountSection(sec);
        const found = discounts.find(d => d.section === sec);
        setDiscountPct(found ? found.percentage : 0);
    };

    const handleSaveSectionDiscount = async (e) => {
        e.preventDefault();
        try {
            const existing = discounts.find(d => d.section === discountSection);
            await api.put('/discounts', {
                section: discountSection,
                percentage: Number(discountPct),
                extraDiscount: existing?.extraDiscount || 0,
                popupEnabled: existing?.popupEnabled || false,
                popupTitle: existing?.popupTitle || '',
                popupMessage: existing?.popupMessage || ''
            });
            toast.success(`Discount updated for ${discountSection}!`);
            fetchDiscounts();
        } catch {
            toast.error('Failed to update discount');
        }
    };

    const handleSavePopupDiscount = async (e) => {
        e.preventDefault();
        try {
            const existing = discounts.find(d => d.section === popupForm.section);
            await api.put('/discounts', {
                section: popupForm.section,
                percentage: existing?.percentage || 0,
                extraDiscount: Number(popupForm.extraDiscount),
                popupEnabled: popupForm.popupEnabled,
                popupTitle: popupForm.popupTitle,
                popupMessage: popupForm.popupMessage
            });
            toast.success('Extra discount popup saved!');
            setShowPopupModal(false);
            fetchDiscounts();
        } catch {
            toast.error('Failed to save popup discount');
        }
    };

    const handleCsvFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => setCsvText(String(evt.target.result || ''));
        reader.readAsText(file);
    };

    const handleDownloadSampleCsv = () => {
        const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'srilaxmi_products_sample.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleBulkCsvUpload = async (e) => {
        e.preventDefault();
        if (!csvText.trim()) return toast.error('Please select or paste a CSV file.');
        setCsvUploading(true);
        try {
            const res = await api.post('/products/bulk-csv', { csvText });
            toast.success(res.data.message);
            setShowCsvModal(false);
            setCsvText('');
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'CSV upload failed');
        } finally {
            setCsvUploading(false);
        }
    };

    const openAddModal = () => {
        setEditProduct(null);
        setForm({ name: '', category: 'electrical', price: '', description: '', stock: '', image: null });
        setShowModal(true);
    };

    const openEditModal = (product) => {
        setEditProduct(product);
        setForm({
            name: product.name,
            category: product.category,
            price: product.price.toString(),
            description: product.description,
            stock: product.stock.toString(),
            image: null
        });
        setShowModal(true);
    };

    const handleChange = (e) => {
        if (e.target.name === 'image') {
            setForm({ ...form, image: e.target.files[0] });
        } else {
            setForm({ ...form, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('category', form.category);
        formData.append('price', form.price);
        formData.append('description', form.description);
        formData.append('stock', form.stock);
        if (form.image) {
            formData.append('image', form.image);
        }

        try {
            if (editProduct) {
                await api.put(`/products/${editProduct._id}`, formData);
                toast.success('Product updated!');
            } else {
                await api.post('/products', formData);
                toast.success('Product added!');
            }
            setShowModal(false);
            fetchProducts();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            toast.success('Product deleted');
            fetchProducts();
        } catch {
            toast.error('Failed to delete product');
        }
    };

    const handleUpdateOrderStatus = async (id, status) => {
        try {
            await api.put(`/orders/${id}/status`, { status });
            toast.success('Order status updated!');
            fetchOrders();
        } catch {
            toast.error('Failed to update status');
        }
    };

    const filteredOrders = orders.filter(o => o._id.includes(searchQuery));

    return (
        <div className="page-container">
            <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <h1>Admin Dashboard</h1>
                <div className="admin-tabs" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: 'none' }}>
                    <button className={`btn btn-sm ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('products')}>Products</button>
                    <button className={`btn btn-sm ${activeTab === 'discounts' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('discounts')}>Discounts</button>
                    <button className={`btn btn-sm ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('orders')}>Orders</button>
                    <button className={`btn btn-sm ${activeTab === 'customers' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab('customers')}>Customers</button>
                </div>
            </div>

            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading...</p>
                </div>
            ) : activeTab === 'products' ? (
                <>
                    <div style={{ marginBottom: '15px', display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary" onClick={() => setShowCsvModal(true)}>
                            <FiUpload /> Upload CSV
                        </button>
                        <button className="btn btn-primary" onClick={openAddModal}>
                            <FiPlus /> Add Product
                        </button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No products yet.</td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product._id}>
                                            <td>
                                                {product.image ? (
                                                    <img src={product.image} alt={product.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                                                ) : (
                                                    <div style={{ width: 48, height: 48, borderRadius: 6, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {product.category === 'electrical' ? 'E' : 'P'}
                                                    </div>
                                                )}
                                            </td>
                                            <td><strong>{product.name}</strong></td>
                                            <td>
                                                <span className={`category-tag tag-${product.category}`}>{product.category}</span>
                                            </td>
                                            <td>₹{product.price.toLocaleString('en-IN')}</td>
                                            <td>{product.stock}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(product)}><FiEdit2 size={14} /></button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product._id)}><FiTrash2 size={14} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : activeTab === 'discounts' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    <form className="product-form" onSubmit={handleSaveSectionDiscount} style={{ marginBottom: 0 }}>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><FiPercent /> Section-wise Discount</h2>
                        <div className="form-group">
                            <label>Select Section</label>
                            <select value={discountSection} onChange={(e) => handleSectionDropdownChange(e.target.value)}>
                                <option value="all">All Sections (Storewide)</option>
                                <option value="electrical">Electrical Items</option>
                                <option value="plumbing">Plumbing Materials</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Discount Percentage (%)</label>
                            <input type="number" min="0" max="90" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-accent btn-full">Apply Section Discount</button>
                    </form>

                    <div className="product-form" style={{ marginBottom: 0 }}>
                        <h2>Customer Extra Discount Popup</h2>
                        <p style={{ color: 'var(--text-sec)', fontSize: '14px', marginBottom: '16px' }}>
                            Show a popup offer to customers with an extra discount on top of section discounts.
                        </p>
                        <button className="btn btn-primary btn-full" onClick={() => setShowPopupModal(true)}>
                            Configure Extra Discount Popup
                        </button>
                        <div style={{ marginTop: '20px', fontSize: '13px', color: 'var(--text-sec)' }}>
                            <strong>Active Rules:</strong>
                            {discounts.length === 0 ? (
                                <p style={{ marginTop: '6px' }}>No discounts configured yet.</p>
                            ) : (
                                discounts.map((d) => (
                                    <div key={d.section} style={{ padding: '6px 0', borderBottom: '1px solid var(--hairline)' }}>
                                        <strong>{d.section.toUpperCase()}</strong>: {d.percentage}% off
                                        {d.popupEnabled ? ` + ${d.extraDiscount}% Extra Popup (${d.popupTitle})` : ''}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            ) : activeTab === 'orders' ? (
                <>
                    <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--hairline)' }}>
                        <FiSearch style={{ marginRight: '10px', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Search by Order ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%' }}
                        />
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.length === 0 ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>No orders found.</td></tr>
                                ) : (
                                    filteredOrders.map(order => (
                                        <tr key={order._id}>
                                            <td style={{ fontFamily: 'monospace' }}>{order._id}</td>
                                            <td>
                                                {order.shippingAddress?.name || order.userId?.name}<br />
                                                <small>{order.shippingAddress?.phone}</small>
                                            </td>
                                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                            <td><strong>₹{order.totalAmount.toLocaleString('en-IN')}</strong></td>
                                            <td>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                                                    style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Processing">Processing</option>
                                                    <option value="Shipped">Shipped</option>
                                                    <option value="Delivered">Delivered</option>
                                                    <option value="Cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td>
                                                <button className="btn btn-secondary btn-sm" onClick={() => setViewInvoiceOrder(order)} title="View Invoice">
                                                    <FiFileText size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Last Login</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>No customers found.</td></tr>
                            ) : (
                                customers.map(user => (
                                    <tr key={user._id}>
                                        <td><strong>{user.name}</strong></td>
                                        <td>{user.email}</td>
                                        <td>{user.phone || '-'}</td>
                                        <td>{user.role}</td>
                                        <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Product Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
                        </div>
                        <form className="modal-body" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Product Name</label>
                                <input type="text" name="name" value={form.name} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select name="category" value={form.category} onChange={handleChange}>
                                    <option value="electrical">Electrical</option>
                                    <option value="plumbing">Plumbing</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Price (₹)</label>
                                <input type="number" name="price" value={form.price} onChange={handleChange} min="0" required />
                            </div>
                            <div className="form-group">
                                <label>Stock Quantity</label>
                                <input type="number" name="stock" value={form.stock} onChange={handleChange} min="0" />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea name="description" value={form.description} onChange={handleChange}></textarea>
                            </div>
                            <div className="form-group">
                                <label>Product Image</label>
                                <input type="file" name="image" accept="image/*" onChange={handleChange} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editProduct ? 'Update Product' : 'Add Product'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CSV Bulk Upload Modal */}
            {showCsvModal && (
                <div className="modal-overlay" onClick={() => setShowCsvModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Bulk Upload Products (CSV)</h2>
                            <button className="btn btn-secondary btn-sm" onClick={handleDownloadSampleCsv}>
                                <FiDownload /> Sample CSV
                            </button>
                        </div>
                        <form className="modal-body" onSubmit={handleBulkCsvUpload}>
                            <div className="form-group">
                                <label>Select .csv file</label>
                                <input type="file" accept=".csv,text/csv" onChange={handleCsvFileChange} />
                            </div>
                            <div className="form-group">
                                <label>Or paste CSV rows (headers: name,category,price,stock,description,image)</label>
                                <textarea
                                    value={csvText}
                                    onChange={(e) => setCsvText(e.target.value)}
                                    placeholder={SAMPLE_CSV}
                                    style={{ minHeight: '140px', fontFamily: 'monospace', fontSize: '12px' }}
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCsvModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-accent" disabled={csvUploading}>
                                    {csvUploading ? 'Uploading...' : 'Upload CSV Products'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Extra Discount Popup Config Modal */}
            {showPopupModal && (
                <div className="modal-overlay" onClick={() => setShowPopupModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Extra Discount Popup Settings</h2>
                        </div>
                        <form className="modal-body" onSubmit={handleSavePopupDiscount}>
                            <div className="form-group">
                                <label>Target Section</label>
                                <select value={popupForm.section} onChange={(e) => setPopupForm({ ...popupForm, section: e.target.value })}>
                                    <option value="all">All Sections</option>
                                    <option value="electrical">Electrical Items</option>
                                    <option value="plumbing">Plumbing Materials</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Extra Discount (%)</label>
                                <input type="number" min="0" max="50" value={popupForm.extraDiscount} onChange={(e) => setPopupForm({ ...popupForm, extraDiscount: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Popup Title</label>
                                <input type="text" value={popupForm.popupTitle} onChange={(e) => setPopupForm({ ...popupForm, popupTitle: e.target.value })} placeholder="e.g., Festive Extra 5% Off!" />
                            </div>
                            <div className="form-group">
                                <label>Popup Message</label>
                                <textarea value={popupForm.popupMessage} onChange={(e) => setPopupForm({ ...popupForm, popupMessage: e.target.value })} />
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', fontSize: '14px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={popupForm.popupEnabled} onChange={(e) => setPopupForm({ ...popupForm, popupEnabled: e.target.checked })} />
                                Enable &amp; show popup to customers
                            </label>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowPopupModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-accent">Save Popup Offer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewInvoiceOrder && <InvoiceModal order={viewInvoiceOrder} onClose={() => setViewInvoiceOrder(null)} />}
        </div>
    );
};

export default AdminDashboard;
