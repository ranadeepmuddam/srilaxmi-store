const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Product = require('./models/Product');
const Discount = require('./models/Discount');
const User = require('./models/User');

async function importData() {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/srilaxmi';
    await mongoose.connect(uri);

    const dataPath = path.join(__dirname, 'seed_data.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    if (Array.isArray(data.products) && data.products.length > 0) {
        for (const p of data.products) {
            await Product.updateOne({ _id: p._id }, { $set: p }, { upsert: true });
        }
        console.log(`Imported ${data.products.length} products`);
    }

    if (Array.isArray(data.discounts) && data.discounts.length > 0) {
        for (const d of data.discounts) {
            await Discount.updateOne({ section: d.section }, { $set: d }, { upsert: true });
        }
        console.log(`Imported ${data.discounts.length} discounts`);
    }

    // Ensure default admin exists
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
        console.log(`Created admin user: ${adminEmail}`);
    }

    process.exit(0);
}

importData().catch((err) => {
    console.error('Import failed:', err);
    process.exit(1);
});
