const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const { verifyToken, isAdmin } = require('../middleware/auth');

// POST /api/enquiry - Submit enquiry
router.post('/', verifyToken, async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email || !phone || !message) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const enquiry = await Enquiry.create({ name, email, phone, message });
        res.status(201).json({ message: 'Enquiry submitted successfully!', enquiry });
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// GET /api/enquiry - Get all enquiries (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const enquiries = await Enquiry.find().sort({ createdAt: -1 });
        res.json(enquiries);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

module.exports = router;
