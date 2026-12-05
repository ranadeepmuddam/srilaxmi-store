const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const User = require('../models/User');
const Discount = require('../models/Discount');
const sendEmail = require('../utils/sendEmail');
const { verifyToken, isAdmin } = require('../middleware/auth');

// POST /api/orders/checkout - Place a COD order
router.post('/checkout', verifyToken, async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty. Cannot place order.' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const { shippingAddress } = req.body;
        if (!shippingAddress || !shippingAddress.name || !shippingAddress.email || !shippingAddress.phone || !shippingAddress.pincode || !shippingAddress.location) {
            return res.status(400).json({ message: 'All shipping fields including email are mandatory.' });
        }

        const discounts = await Discount.find();
        const getDiscountedPrice = (product) => {
            const allRule = discounts.find(d => d.section === 'all');
            const catRule = discounts.find(d => d.section === product.category);
            let totalPct = 0;
            if (allRule) {
                totalPct += allRule.percentage || 0;
                if (allRule.popupEnabled) totalPct += allRule.extraDiscount || 0;
            }
            if (catRule) {
                totalPct += catRule.percentage || 0;
                if (catRule.popupEnabled) totalPct += catRule.extraDiscount || 0;
            }
            totalPct = Math.min(90, Math.max(0, totalPct));
            return Math.round(product.price * (1 - totalPct / 100));
        };

        let totalAmount = 0;
        const orderItems = [];

        cart.items.forEach(item => {
            if (item.productId) {
                const finalPrice = getDiscountedPrice(item.productId);
                totalAmount += item.quantity * finalPrice;
                orderItems.push({
                    productId: item.productId._id,
                    quantity: item.quantity,
                    price: finalPrice,
                    name: item.productId.name
                });
            }
        });

        const order = new Order({
            userId: req.user.id,
            items: orderItems,
            totalAmount,
            paymentMethod: 'COD',
            shippingAddress
        });

        await order.save();
        await Cart.findOneAndDelete({ userId: req.user.id });

        // Format Items for Email
        const itemsHtml = orderItems.map(item => `
            <tr>
                <td style="padding: 10px; border: 1px solid #ddd;">${item.name}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">₹${item.price}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">₹${item.quantity * item.price}</td>
            </tr>
        `).join('');

        const invoiceHtml = `
            <h2>Thank you for your order!</h2>
            <p>Hi ${user.name}, your Cash on Delivery (COD) order has been placed successfully.</p>
            <h3>Order Summary - Order ID: ${order._id}</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <tr style="background-color: #f8f9fa;">
                    <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Product</th>
                    <th style="padding: 10px; border: 1px solid #ddd;">Quantity</th>
                    <th style="padding: 10px; border: 1px solid #ddd; text-align: right;">Price</th>
                    <th style="padding: 10px; border: 1px solid #ddd; text-align: right;">Total</th>
                </tr>
                ${itemsHtml}
                <tr>
                    <td colspan="3" style="padding: 10px; border: 1px solid #ddd; text-align: right; font-weight: bold;">Grand Total:</td>
                    <td style="padding: 10px; border: 1px solid #ddd; text-align: right; font-weight: bold;">₹${totalAmount}</td>
                </tr>
            </table>
            <p>We will prepare your order for shipping shortly.</p>
            <p>- Srilaxmi Electrical & Engineering</p>
        `;

        // Send Email to Customer (use shipping email entered at checkout, fallback to account email)
        const customerEmail = shippingAddress.email || user.email;
        const customerEmailResult = await sendEmail({
            email: customerEmail,
            subject: `Invoice for Order #${order._id}`,
            html: invoiceHtml
        });

        // Send Email Notification to Store Owner (Admin)
        await sendEmail({
            email: 'ranamuddam@gmail.com',
            subject: `New COD Order Received! #${order._id}`,
            html: `
                <h2>New Order Alert</h2>
                <p>A new Cash on Delivery order was placed by ${user.name} (${user.email}).</p>
                <p><strong>Order ID:</strong> ${order._id}</p>
                <p><strong>Phone:</strong> ${shippingAddress.phone}</p>
                <p><strong>Address:</strong> ${shippingAddress.location} - ${shippingAddress.pincode}</p>
                <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
            `
        });

        res.status(201).json({
            message: customerEmailResult.mode === 'gmail'
                ? 'Order placed! Invoice sent to your email.'
                : 'Order placed! (Configure Gmail in server/.env for live inbox delivery)',
            order,
            emailMode: customerEmailResult.mode || 'failed',
            emailPreviewUrl: customerEmailResult.previewUrl || null
        });

    } catch (error) {
        console.error('Checkout error:', error);
        res.status(500).json({ message: 'Server error during checkout.', error: error.message });
    }
});

// GET /api/orders/myorders - Get orders for logged-in user
router.get('/myorders', verifyToken, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// GET /api/orders/track/:id - Track specific order by ID
router.get('/track/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('items.productId');
        if (!order) {
            return res.status(404).json({ message: 'Order not found.' });
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Invalid Order ID or Server error.', error: error.message });
    }
});

// GET /api/orders - Get all orders (Admin Only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// PUT /api/orders/:id/status - Update order status (Admin Only)
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value.' });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        // Send email to customer about status update (prefer shipping email, fallback to account email)
        const user = await User.findById(order.userId);
        const recipientEmail = order.shippingAddress?.email || user?.email;
        const recipientName = order.shippingAddress?.name || user?.name || 'Customer';
        if (recipientEmail) {
            await sendEmail({
                email: recipientEmail,
                subject: `Order #${order._id} Status Updated: ${status}`,
                html: `
                    <h2>Order Status Update</h2>
                    <p>Hi ${recipientName},</p>
                    <p>Your order <strong>#${order._id}</strong> (Total: ₹${order.totalAmount}) has been updated to: <strong>${status}</strong>.</p>
                    <p>- Srilaxmi Electrical & Engineering</p>
                `
            });
        }

        res.json({ message: 'Order status updated successfully.', order });
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

module.exports = router;
