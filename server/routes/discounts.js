const express = require('express');
const router = express.Router();
const Discount = require('../models/Discount');
const { verifyToken, isAdmin } = require('../middleware/auth');

// GET /api/discounts - Get all section discounts & active popup
router.get('/', async (req, res) => {
    try {
        const discounts = await Discount.find().sort({ section: 1 });
        res.json(discounts);
    } catch (error) {
        res.status(500).json({ message: 'Failed to load discounts.' });
    }
});

// PUT /api/discounts - Admin sets/updates discount for a section ('all' | 'electrical' | 'plumbing')
router.put('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const { section, percentage, extraDiscount, popupEnabled, popupTitle, popupMessage } = req.body;
        if (!['all', 'electrical', 'plumbing'].includes(section)) {
            return res.status(400).json({ message: 'Invalid section. Use all, electrical, or plumbing.' });
        }

        const pct = Math.min(90, Math.max(0, Number(percentage) || 0));
        const extra = Math.min(50, Math.max(0, Number(extraDiscount) || 0));

        const doc = await Discount.findOneAndUpdate(
            { section },
            {
                section,
                percentage: pct,
                extraDiscount: extra,
                popupEnabled: Boolean(popupEnabled),
                popupTitle: (popupTitle || '').trim(),
                popupMessage: (popupMessage || '').trim()
            },
            { upsert: true, new: true, runValidators: true }
        );

        res.json(doc);
    } catch (error) {
        res.status(500).json({ message: 'Failed to save discount.' });
    }
});

module.exports = router;
