import { useState, useEffect } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, MapPin, Package } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/api';
import InvoiceModal from './InvoiceModal';
import { useAuth } from '../context/AuthContext';
import { getProductDiscount } from '../utils/discounts';

const CartSidebar = ({ open, onClose, cart, onUpdateQty, onRemove }) => {
    const { user } = useAuth();
    const items = cart?.items || [];
    const [discounts, setDiscounts] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [invoiceOrder, setInvoiceOrder] = useState(null);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [address, setAddress] = useState({ name: '', email: '', phone: '', pincode: '', location: '' });
    const [saveAddress, setSaveAddress] = useState(true);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);
    const [emailPreviewUrl, setEmailPreviewUrl] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get('/auth/me');
                const saved = res.data.user.address || {};
                setAddress({
                    name: saved.name || res.data.user.name || '',
                    email: saved.email || res.data.user.email || '',
                    phone: saved.phone || '',
                    pincode: saved.pincode || '',
                    location: saved.location || ''
                });
            } catch (error) {
                console.error("Failed to fetch user address", error);
            }
        };
        if (open) {
            fetchUser();
            api.get('/discounts').then(res => setDiscounts(res.data || [])).catch(() => {});
        }
    }, [open]);

    const handleCheckout = async () => {
        if (!user) {
            return toast.error("Please sign in to place an order.");
        }
        if (!address.name?.trim() || !address.email?.trim() || !address.phone?.trim() || !address.pincode?.trim() || !address.location?.trim()) {
            return toast.error("All shipping fields including email are mandatory.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim())) {
            return toast.error("Please enter a valid email address.");
        }
        setIsProcessing(true);
        try {
            if (saveAddress) {
                await api.put('/auth/me/address', address);
            }
            const response = await api.post('/orders/checkout', { shippingAddress: address });
            toast.success(response.data.message || 'Order placed successfully!');
            setPlacedOrder(response.data.order);
            setEmailPreviewUrl(response.data.emailPreviewUrl || null);
            setOrderSuccess(true);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error placing order');
        } finally {
            setIsProcessing(false);
        }
    };

    const closeInvoice = () => {
        setInvoiceOrder(null);
    };

    const handleCloseSidebar = () => {
        if (orderSuccess) {
            window.location.reload();
        } else {
            onClose();
        }
    };

    const total = items.reduce((sum, item) => {
        if (item.productId) {
            const { finalPrice } = getProductDiscount(item.productId, discounts);
            return sum + (finalPrice * item.quantity);
        }
        return sum;
    }, 0);

    const handleAddressChange = (e) => {
        setAddress({ ...address, [e.target.name]: e.target.value });
    };

    return (
        <>
            <div className={`cart-overlay ${open ? 'open' : ''}`} onClick={handleCloseSidebar} />
            <div className={`cart-sidebar ${open ? 'open' : ''}`}>
                <div className="cart-header">
                    <h2>{orderSuccess ? 'Order placed' : 'Your cart'}</h2>
                    <button className="cart-close" onClick={handleCloseSidebar}>
                        <X size={16} strokeWidth={1.5} />
                    </button>
                </div>

                {orderSuccess ? (
                    <div style={{ padding: '32px 24px', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <div style={{ color: 'var(--positive)', marginBottom: '12px' }}><ShoppingBag size={44} strokeWidth={1.5} /></div>
                        <h2 style={{ marginBottom: '6px', color: 'var(--text)', fontSize: '20px', fontWeight: '700' }}>Order confirmed</h2>
                        <p style={{ color: 'var(--text-sec)', marginBottom: '6px', fontSize: '14px' }}>
                            Order ID: <span style={{ fontFamily: 'var(--mono)', fontSize: '12px' }}>{placedOrder?._id}</span>
                        </p>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '13px' }}>
                            Total: ₹{placedOrder?.totalAmount?.toLocaleString('en-IN')} · Cash on Delivery
                        </p>

                        <button
                            className="btn btn-accent btn-full"
                            style={{ marginBottom: '10px' }}
                            onClick={() => setInvoiceOrder(placedOrder)}
                        >
                            View invoice
                        </button>
                        {placedOrder && (
                            <>
                                <a
                                    className="btn btn-secondary btn-full"
                                    style={{ marginBottom: '10px', color: '#15803d', borderColor: '#bbf7d0', background: '#f0fdf4' }}
                                    href={`https://wa.me/?text=${encodeURIComponent(
                                        `Order Confirmed - Srilaxmi Electrical & Engineering\nOrder ID: ${placedOrder._id}\nName: ${placedOrder.shippingAddress?.name}\nPhone: ${placedOrder.shippingAddress?.phone}\nTotal: Rs.${placedOrder.totalAmount}`
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Send order on WhatsApp
                                </a>
                                <a
                                    className="btn btn-secondary btn-full"
                                    style={{ marginBottom: '10px' }}
                                    href={`sms:${placedOrder.shippingAddress?.phone || ''}?body=${encodeURIComponent(
                                        `Order Confirmed - Srilaxmi Electrical. Order ID: ${placedOrder._id}, Total: Rs.${placedOrder.totalAmount} (COD)`
                                    )}`}
                                >
                                    Send SMS confirmation
                                </a>
                            </>
                        )}
                        {emailPreviewUrl && (
                            <a
                                className="btn btn-secondary btn-full"
                                style={{ marginBottom: '10px' }}
                                href={emailPreviewUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Preview test email receipt
                            </a>
                        )}
                        <button
                            className="btn btn-secondary btn-full"
                            onClick={handleCloseSidebar}
                        >
                            Continue shopping
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="cart-items" style={{ display: showAddressForm ? 'none' : 'block' }}>
                    {items.length === 0 ? (
                        <div className="cart-empty">
                            <ShoppingBag size={40} strokeWidth={1.2} />
                            <p>Your cart is empty</p>
                        </div>
                    ) : (
                        items.map((item) => (
                            item.productId && (
                                <div className="cart-item" key={item.productId._id}>
                                    <div className="item-img">
                                        {item.productId.image ? (
                                            <img src={item.productId.image} alt={item.productId.name} />
                                        ) : (
                                            <Package size={24} strokeWidth={1.2} style={{ color: 'var(--text-muted)' }} />
                                        )}
                                    </div>
                                    <div className="item-details">
                                        <div className="item-name">{item.productId.name}</div>
                                        <div className="item-price">₹{item.productId.price}</div>
                                        <div className="qty-controls">
                                            <button className="qty-btn" onClick={() => onUpdateQty(item.productId._id, item.quantity - 1)}>
                                                <Minus size={12} strokeWidth={1.5} />
                                            </button>
                                            <span className="qty">{item.quantity}</span>
                                            <button className="qty-btn" onClick={() => onUpdateQty(item.productId._id, item.quantity + 1)}>
                                                <Plus size={12} strokeWidth={1.5} />
                                            </button>
                                        </div>
                                    </div>
                                    <button className="remove-btn" onClick={() => onRemove(item.productId._id)}>
                                        <Trash2 size={15} strokeWidth={1.5} />
                                    </button>
                                </div>
                            )
                        ))
                    )}
                </div>

                {showAddressForm && (
                    <div className="address-form" style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
                        <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: '500' }}>
                            <MapPin size={16} strokeWidth={1.5} style={{ color: 'var(--accent)' }} /> Shipping details
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <input className="cart-input" type="text" name="name" placeholder="Full name *" value={address.name || ''} onChange={handleAddressChange} required />
                            <input className="cart-input" type="email" name="email" placeholder="Email address * (for invoice)" value={address.email || ''} onChange={handleAddressChange} required />
                            <input className="cart-input" type="tel" name="phone" placeholder="Phone number *" value={address.phone || ''} onChange={handleAddressChange} required />
                            <input className="cart-input" type="text" name="pincode" placeholder="Pincode *" value={address.pincode || ''} onChange={handleAddressChange} required />
                            <textarea className="cart-input" name="location" placeholder="Full address *" value={address.location || ''} onChange={handleAddressChange} style={{ minHeight: '80px', resize: 'vertical' }} required />
                            
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
                                <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                                Save this address for future orders
                            </label>
                        </div>
                    </div>
                )}

                {items.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-total">
                            <span>Total</span>
                            <span className="total-amount">₹{total.toLocaleString('en-IN')}</span>
                        </div>
                        
                        {!showAddressForm ? (
                            <button 
                                className="btn btn-accent btn-full"
                                style={{ marginTop: '12px' }}
                                onClick={() => setShowAddressForm(true)}
                            >
                                Proceed to checkout
                            </button>
                        ) : (
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                                <button 
                                    className="btn btn-secondary"
                                    onClick={() => setShowAddressForm(false)}
                                >
                                    Back
                                </button>
                                <button 
                                    className="btn btn-accent"
                                    style={{ flex: 1 }}
                                    disabled={isProcessing}
                                    onClick={handleCheckout}
                                >
                                    {isProcessing ? 'Placing order…' : 'Confirm order'}
                                </button>
                            </div>
                        )}
                    </div>
                )}
                </>
                )}
            </div>
            {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={closeInvoice} />}
        </>
    );
};

export default CartSidebar;
