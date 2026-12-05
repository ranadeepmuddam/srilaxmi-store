const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { verifyToken } = require('../middleware/auth');

// GET /api/cart - Get user's cart
router.get('/', verifyToken, async (req, res) => {
    try {
        let cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        if (!cart) {
            cart = { items: [] };
        }
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// POST /api/cart - Add or update item in cart
router.post('/', verifyToken, async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId) {
            return res.status(400).json({ message: 'Product ID is required.' });
        }

        let cart = await Cart.findOne({ userId: req.user.id });

        if (!cart) {
            cart = await Cart.create({
                userId: req.user.id,
                items: [{ productId, quantity: quantity || 1 }]
            });
        } else {
            const existingItem = cart.items.find(
                item => item.productId.toString() === productId
            );

            if (existingItem) {
                existingItem.quantity = quantity || existingItem.quantity + 1;
            } else {
                cart.items.push({ productId, quantity: quantity || 1 });
            }

            await cart.save();
        }

        cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// PUT /api/cart/:productId - Update quantity of item
router.put('/:productId', verifyToken, async (req, res) => {
    try {
        const { quantity } = req.body;
        const cart = await Cart.findOne({ userId: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found.' });
        }

        const item = cart.items.find(
            item => item.productId.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({ message: 'Item not found in cart.' });
        }

        if (quantity <= 0) {
            cart.items = cart.items.filter(
                item => item.productId.toString() !== req.params.productId
            );
        } else {
            item.quantity = quantity;
        }

        await cart.save();
        const updatedCart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// DELETE /api/cart/:productId - Remove item from cart
router.delete('/:productId', verifyToken, async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found.' });
        }

        cart.items = cart.items.filter(
            item => item.productId.toString() !== req.params.productId
        );

        await cart.save();
        const updatedCart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
        res.json(updatedCart);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

module.exports = router;
