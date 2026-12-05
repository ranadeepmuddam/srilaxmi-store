import React from 'react';
import { FiPrinter, FiX } from 'react-icons/fi';

const InvoiceModal = ({ order, onClose }) => {
    if (!order) return null;

    // Pull user from local storage (standard setup for React apps using JWT)
    const userString = localStorage.getItem('user');
    let user = { name: 'Customer', email: '' };
    try {
        if (userString) user = JSON.parse(userString);
    } catch(e) {}

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
            <head>
                <title>Invoice #${order._id}</title>
                <style>
                    body { font-family: sans-serif; padding: 20px; color: #333; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border-bottom: 1px solid #ddd; padding: 12px; text-align: left; }
                    .header { text-align: center; border-bottom: 2px dashed #ccc; padding-bottom: 20px; margin-bottom: 20px; }
                    .flex-between { display: flex; justify-content: space-between; margin-bottom: 20px; }
                    .text-right { text-align: right; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>SRILAXMI ELECTRICAL & ENGINEERING</h2>
                    <p style="color: #666; margin:0;">Order Invoice / Receipt</p>
                </div>
                <div class="flex-between">
                    <div>
                        <h4 style="margin: 0 0 5px;">Bill To:</h4>
                        <p style="margin: 0;"><strong>Name:</strong> ${user.name}</p>
                        <p style="margin: 0;"><strong>Email:</strong> ${user.email}</p>
                    </div>
                    <div class="text-right">
                        <h4 style="margin: 0 0 5px;">Order Details:</h4>
                        <p style="margin: 0;"><strong>Order ID:</strong> #${order._id}</p>
                        <p style="margin: 0;"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
                        <p style="margin: 0;"><strong>Payment:</strong> Cash on Delivery</p>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr style="background:#f8f9fa;">
                            <th>Item</th>
                            <th>Qty</th>
                            <th class="text-right">Price</th>
                            <th class="text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => `
                            <tr>
                                <td>${item.name || 'Product'}</td>
                                <td>${item.quantity}</td>
                                <td class="text-right">₹${item.price}</td>
                                <td class="text-right">₹${item.quantity * item.price}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <h3 class="text-right">GRAND TOTAL: ₹${order.totalAmount}</h3>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 200);
    };

    return (
        <div className="invoice-overlay" style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, 
            display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
            <div className="invoice-content" style={{
                background: 'white', color: '#0f172a', padding: '30px', borderRadius: '10px', 
                width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}><FiX /></button>
                </div>
                
                <div style={{ textAlign: 'center', borderBottom: '2px dashed #ccc', paddingBottom: '20px', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0, color: '#0f172a' }}>SRILAXMI ELECTRICAL & ENGINEERING</h2>
                    <p style={{ margin: '5px 0 0', color: '#666' }}>Order Invoice / Receipt</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div>
                        <h4 style={{ margin: '0 0 5px' }}>Bill To:</h4>
                        <p style={{ margin: 0 }}><strong>Name:</strong> {user.name}</p>
                        <p style={{ margin: 0 }}><strong>Email:</strong> {user.email}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h4 style={{ margin: '0 0 5px' }}>Order Details:</h4>
                        <p style={{ margin: 0 }}><strong>Order ID:</strong> #{order._id}</p>
                        <p style={{ margin: 0 }}><strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                        <p style={{ margin: 0 }}><strong>Payment:</strong> Cash on Delivery</p>
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                    <thead>
                        <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #ddd' }}>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Item</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Qty</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>Price</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={{ padding: '10px' }}>{item.name || 'Product'}</td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>{item.quantity}</td>
                                <td style={{ padding: '10px', textAlign: 'right' }}>₹{item.price}</td>
                                <td style={{ padding: '10px', textAlign: 'right' }}>₹{item.quantity * item.price}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div style={{ textAlign: 'right', borderTop: '2px solid #ccc', paddingTop: '15px' }}>
                    <h3 style={{ margin: 0 }}>GRAND TOTAL: ₹{order.totalAmount}</h3>
                </div>

                <div style={{ marginTop: '30px', display: 'flex', gap: '10px' }}>
                    <button onClick={handlePrint} style={{
                        flex: 1, padding: '12px', background: '#e2e8f0', color: '#333', 
                        border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontWeight: 'bold'
                    }}>
                        <FiPrinter /> Print Invoice
                    </button>
                    <button onClick={onClose} style={{
                        flex: 2, padding: '12px', background: '#0f172a', color: 'white', 
                        border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold'
                    }}>
                        Close & Continue Shopping
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InvoiceModal;
