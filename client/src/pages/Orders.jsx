import { useState, useEffect } from 'react';
import api from '../api/api';
import toast from 'react-hot-toast';
import { FiSearch, FiPackage, FiFileText } from 'react-icons/fi';
import InvoiceModal from '../components/InvoiceModal';

const Orders = () => {
    const [myOrders, setMyOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [trackId, setTrackId] = useState('');
    const [trackedOrder, setTrackedOrder] = useState(null);
    const [viewInvoiceOrder, setViewInvoiceOrder] = useState(null);

    useEffect(() => {
        fetchMyOrders();
    }, []);

    const fetchMyOrders = async () => {
        try {
            const res = await api.get('/orders/myorders');
            setMyOrders(res.data);
        } catch (error) {
            toast.error('Failed to load your orders.');
        } finally {
            setLoading(false);
        }
    };

    const handleTrackOrder = async (e) => {
        e.preventDefault();
        if (!trackId.trim()) return;
        try {
            const res = await api.get(`/orders/track/${trackId.trim()}`);
            setTrackedOrder(res.data);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Order not found.');
            setTrackedOrder(null);
        }
    };

    const renderTrackingStepper = (status) => {
        if (status === 'Cancelled') {
            return (
                <div style={{ padding: '20px', background: '#ffebee', color: '#c62828', borderRadius: '8px', textAlign: 'center', marginTop: '15px' }}>
                    <h3 style={{ margin: 0 }}>🚫 Order Cancelled</h3>
                    <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>This order has been cancelled.</p>
                </div>
            );
        }

        const steps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
        const currentIdx = steps.indexOf(status) === -1 ? 0 : steps.indexOf(status);

        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '25px', marginBottom: '25px', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '4px', background: 'var(--border-color)', zIndex: 0 }}></div>
                <div style={{ position: 'absolute', top: '15px', left: '10%', width: `${currentIdx * 26.66}%`, height: '4px', background: 'var(--primary-color, #3b82f6)', zIndex: 1, transition: 'width 0.5s ease' }}></div>
                
                {steps.map((step, idx) => {
                    const isCompleted = idx <= currentIdx;
                    return (
                        <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, width: '80px' }}>
                            <div style={{ 
                                width: '34px', height: '34px', borderRadius: '50%', 
                                background: isCompleted ? 'var(--primary-color, #3b82f6)' : 'var(--bg-elevated)', 
                                border: isCompleted ? '2px solid var(--primary-color, #3b82f6)' : '2px solid var(--border-color)',
                                color: isCompleted ? 'white' : 'var(--text-secondary)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px',
                                boxShadow: isCompleted ? '0 0 10px rgba(59,130,246,0.3)' : 'none',
                                transition: 'all 0.3s'
                            }}>
                                {isCompleted ? '✓' : idx + 1}
                            </div>
                            <span style={{ marginTop: '8px', fontSize: '12px', fontWeight: isCompleted ? 'bold' : 'normal', color: isCompleted ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                {step}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="page-container">
            <h1 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FiPackage /> My Orders & Tracking
            </h1>

            <div className="tracking-section" style={{ background: 'var(--bg-elevated)', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                <h3>Track an Order</h3>
                <form onSubmit={handleTrackOrder} style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1, background: 'var(--bg-primary)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <FiSearch style={{ marginRight: '10px', color: 'var(--text-secondary)' }} />
                        <input 
                            type="text" 
                            placeholder="Enter your Order ID (e.g. 64b2c...)" 
                            value={trackId}
                            onChange={(e) => setTrackId(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', color: 'var(--text-primary)' }}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">Track</button>
                </form>

                {trackedOrder && (
                    <div className="tracked-order-result" style={{ marginTop: '20px', padding: '15px', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                            <h4>Order: <span style={{ fontFamily: 'monospace' }}>{trackedOrder._id}</span></h4>
                            <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                                Total: ₹{trackedOrder.totalAmount?.toLocaleString('en-IN')}
                            </span>
                        </div>
                        
                        {renderTrackingStepper(trackedOrder.status)}
                        
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '5px' }}>
                            Placed on: {new Date(trackedOrder.createdAt).toLocaleDateString()}
                        </p>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Shipping to: {trackedOrder.shippingAddress?.name}, {trackedOrder.shippingAddress?.location}
                        </p>
                        <button className="btn btn-secondary btn-sm" style={{ marginTop: '15px' }} onClick={() => setViewInvoiceOrder(trackedOrder)}>
                            <FiFileText /> View Invoice
                        </button>
                    </div>
                )}
            </div>

            <div className="my-orders-section">
                <h3>Order History</h3>
                {loading ? (
                    <p>Loading your orders...</p>
                ) : myOrders.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', marginTop: '15px' }}>You haven't placed any orders yet.</p>
                ) : (
                    <div className="admin-table-wrapper" style={{ marginTop: '15px' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Invoice</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myOrders.map(order => (
                                    <tr key={order._id}>
                                        <td style={{ fontFamily: 'monospace' }}>{order._id}</td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td><strong>₹{order.totalAmount.toLocaleString('en-IN')}</strong></td>
                                        <td>{order.status}</td>
                                        <td>
                                            <button className="btn btn-secondary btn-sm" onClick={() => setViewInvoiceOrder(order)}>
                                                <FiFileText size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {viewInvoiceOrder && <InvoiceModal order={viewInvoiceOrder} onClose={() => setViewInvoiceOrder(null)} />}
        </div>
    );
};

export default Orders;
