const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const Product = require('../models/Product');
const Discount = require('../models/Discount');
const User = require('../models/User');

async function autoSeedIfEmpty() {
    try {
        const productCount = await Product.countDocuments();
        const dataPath = path.join(__dirname, '..', 'seed_data.json');

        if (productCount === 0 && fs.existsSync(dataPath)) {
            const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
            if (Array.isArray(data.products) && data.products.length > 0) {
                for (const p of data.products) {
                    await Product.updateOne({ _id: p._id }, { $set: p }, { upsert: true });
                }
                console.log(`✅ Auto-seeded ${data.products.length} products`);
            }
            if (Array.isArray(data.discounts) && data.discounts.length > 0) {
                for (const d of data.discounts) {
                    await Discount.updateOne({ section: d.section }, { $set: d }, { upsert: true });
                }
                console.log(`✅ Auto-seeded ${data.discounts.length} discounts`);
            }
        }

        const adminEmail = process.env.ADMIN_EMAIL || 'admin@srilaxmi.com';
        const existingAdmin = await User.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
            await User.create({
                name: 'Admin',
                email: adminEmail,
                phone: '9999999999',
                password: hash,
                isEmailVerified: true,
                isPhoneVerified: true,
                role: 'admin'
            });
            console.log(`✅ Auto-created admin account: ${adminEmail}`);
        }
    } catch (err) {
        console.error('Auto-seed warning:', err.message);
    }
}

module.exports = autoSeedIfEmpty;
