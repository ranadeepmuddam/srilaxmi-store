const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Multer config for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed.'));
        }
    }
});

// GET /api/products - Get all products (optional ?category=electrical|plumbing)
router.get('/', verifyToken, async (req, res) => {
    try {
        const filter = {};
        if (req.query.category) {
            filter.category = req.query.category;
        }
        const products = await Product.find(filter).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// GET /api/products/:id - Get single product
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found.' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// POST /api/products - Create product (Admin only)
router.post('/', verifyToken, isAdmin, upload.single('image'), async (req, res) => {
    try {
        const { name, category, price, description, stock } = req.body;

        if (!name || !category || !price) {
            return res.status(400).json({ message: 'Name, category, and price are required.' });
        }

        const product = await Product.create({
            name,
            category,
            price: Number(price),
            description: description || '',
            stock: stock ? Number(stock) : 0,
            image: req.file ? `/uploads/${req.file.filename}` : ''
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// Helper: parse a single CSV row respecting quoted fields
function parseCsvRow(line) {
    const result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                cur += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            result.push(cur.trim());
            cur = '';
        } else {
            cur += ch;
        }
    }
    result.push(cur.trim());
    return result;
}

// POST /api/products/bulk-csv - Bulk upload products from CSV (Admin only)
router.post('/bulk-csv', verifyToken, isAdmin, async (req, res) => {
    try {
        const { csvText } = req.body;
        if (!csvText || typeof csvText !== 'string') {
            return res.status(400).json({ message: 'CSV text is required.' });
        }

        const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length < 2) {
            return res.status(400).json({ message: 'CSV must include a header row and at least one product row.' });
        }

        const headers = parseCsvRow(lines[0]).map(h => h.toLowerCase());
        const idx = {
            name: headers.indexOf('name'),
            category: headers.indexOf('category'),
            price: headers.indexOf('price'),
            stock: headers.indexOf('stock'),
            description: headers.indexOf('description'),
            image: headers.indexOf('image')
        };

        if (idx.name === -1 || idx.category === -1 || idx.price === -1) {
            return res.status(400).json({ message: 'CSV header must contain at least: name, category, price' });
        }

        const validProducts = [];
        const errors = [];

        for (let i = 1; i < lines.length; i++) {
            const cols = parseCsvRow(lines[i]);
            const name = cols[idx.name];
            const category = (cols[idx.category] || '').toLowerCase();
            const price = Number(cols[idx.price]);
            const stock = idx.stock !== -1 && cols[idx.stock] !== '' ? Number(cols[idx.stock]) : 0;
            const description = idx.description !== -1 ? (cols[idx.description] || '') : '';
            const image = idx.image !== -1 ? (cols[idx.image] || '') : '';

            if (!name || !['electrical', 'plumbing'].includes(category) || Number.isNaN(price) || price < 0) {
                errors.push(`Row ${i + 1}: Invalid name, category (must be electrical or plumbing), or price.`);
                continue;
            }

            validProducts.push({
                name,
                category,
                price,
                stock: Number.isNaN(stock) || stock < 0 ? 0 : stock,
                description,
                image
            });
        }

        if (validProducts.length === 0) {
            return res.status(400).json({ message: 'No valid products found in CSV.', errors });
        }

        const inserted = await Product.insertMany(validProducts);
        res.status(201).json({
            message: `Uploaded ${inserted.length} products successfully.`,
            insertedCount: inserted.length,
            skippedCount: errors.length,
            errors
        });
    } catch (error) {
        console.error('Bulk CSV error:', error);
        res.status(500).json({ message: 'Failed to process CSV upload.' });
    }
});

// PUT /api/products/:id - Update product (Admin only)
router.put('/:id', verifyToken, isAdmin, upload.single('image'), async (req, res) => {
    try {
        const { name, category, price, description, stock } = req.body;
        const updateData = {};

        if (name) updateData.name = name;
        if (category) updateData.category = category;
        if (price) updateData.price = Number(price);
        if (description !== undefined) updateData.description = description;
        if (stock !== undefined) updateData.stock = Number(stock);
        if (req.file) updateData.image = `/uploads/${req.file.filename}`;

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: 'Product not found.' });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

// DELETE /api/products/:id - Delete product (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found.' });
        }
        res.json({ message: 'Product deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error.', error: error.message });
    }
});

module.exports = router;
