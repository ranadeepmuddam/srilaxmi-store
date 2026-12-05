const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function exportData() {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/srilaxmi';
    await mongoose.connect(uri);
    const db = mongoose.connection.db;

    const products = await db.collection('products').find({}).toArray();
    const discounts = await db.collection('discounts').find({}).toArray();

    const exportObj = { exportedAt: new Date().toISOString(), products, discounts };
    const outPath = path.join(__dirname, 'seed_data.json');
    fs.writeFileSync(outPath, JSON.stringify(exportObj, null, 2));
    console.log(`Exported ${products.length} products and ${discounts.length} discounts to ${outPath}`);
    process.exit(0);
}

exportData().catch((err) => {
    console.error('Export failed:', err);
    process.exit(1);
});
