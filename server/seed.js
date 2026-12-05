const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✓ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        console.log('✓ Cleared existing data');

        // Create admin user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        await User.create({
            name: 'Admin',
            email: 'admin@srilaxmi.com',
            password: hashedPassword,
            role: 'admin'
        });
        console.log('✓ Admin user created (admin@srilaxmi.com / admin123)');

        // Create sample products (Inspired by Maru Electricals & Plasto Tanks and Pipes)
        const products = [
            // Electricals (Maru Inspired)
            {
                name: 'Maru Ultra-Slim 12W LED Concealed Panel Light',
                category: 'electrical',
                price: 350,
                description: 'Energy-efficient die-cast aluminum LED panel light with surge protection. Cool white 6500K.',
                stock: 45,
                image: ''
            },
            {
                name: 'Maru Designer 8-Module Glass Finish Switch Board',
                category: 'electrical',
                price: 890,
                description: 'Flame retardant modular switch plate with real toughened glass finish and copper contact switches.',
                stock: 35,
                image: ''
            },
            {
                name: 'ISI Copper Wire 1.5mm (90m Roll)',
                category: 'electrical',
                price: 2800,
                description: '100% pure electrolytic copper wire with multi-layer flame retardant PVC insulation.',
                stock: 25,
                image: ''
            },
            {
                name: 'MCB 32A Single Pole (C-Curve)',
                category: 'electrical',
                price: 210,
                description: 'Miniature Circuit Breaker with 10kA breaking capacity for short circuit and overload protection.',
                stock: 50,
                image: ''
            },
            {
                name: 'Heavy Duty 63A Double Pole Isolator MCB',
                category: 'electrical',
                price: 540,
                description: 'Main incoming power isolator for residential and commercial distribution boards.',
                stock: 20,
                image: ''
            },
            {
                name: 'High Speed Decorative Ceiling Fan 1200mm',
                category: 'electrical',
                price: 2450,
                description: '400 RPM high air delivery fan with double ball bearing motor and powder coated blades.',
                stock: 15,
                image: ''
            },
            {
                name: 'Ceiling Fan Capacitor 2.5mfd',
                category: 'electrical',
                price: 85,
                description: 'Heavy duty polypropylene film capacitor. Fits all standard ceiling fan motors.',
                stock: 100,
                image: ''
            },

            // Plumbing (Plasto Inspired)
            {
                name: 'Plasto 1000L 4-Layer Antibacterial Water Storage Tank',
                category: 'plumbing',
                price: 6500,
                description: 'Heavy-duty food grade UV protected water tank with extra strength ribs and threaded cover.',
                stock: 10,
                image: ''
            },
            {
                name: 'Plasto CPVC Heavy Duty Pipe 1 inch (3m Length)',
                category: 'plumbing',
                price: 320,
                description: 'SDR 11 high pressure CPVC pipe for hot and cold potable water distribution. Lead-free.',
                stock: 60,
                image: ''
            },
            {
                name: 'Plasto UPVC High Pressure Pipe 2 inch (6m)',
                category: 'plumbing',
                price: 1250,
                description: 'Schedule 40 UPVC pipe suitable for main water supply line and agricultural irrigation.',
                stock: 30,
                image: ''
            },
            {
                name: 'PVC Heavy Duty Ball Valve 1/2 inch',
                category: 'plumbing',
                price: 95,
                description: '100% leak-proof PVC ball valve with EPDM seal for effortless quarter-turn operation.',
                stock: 75,
                image: ''
            },
            {
                name: 'Chrome Plated Brass Bathroom Tap (Pillar Cock)',
                category: 'plumbing',
                price: 650,
                description: 'Solid brass body pillar cock tap with mirror chrome plating and foam flow aerator.',
                stock: 25,
                image: ''
            },
            {
                name: 'Water Tank Automatic Level Float Valve',
                category: 'plumbing',
                price: 180,
                description: 'Anti-corrosive brass float valve mechanism to prevent overhead water tank overflow.',
                stock: 45,
                image: ''
            },
            {
                name: 'GI Threaded Pipe Elbow 3/4 inch',
                category: 'plumbing',
                price: 55,
                description: 'Galvanized iron 90 degree elbow fitting with heavy zinc coating for rust resistance.',
                stock: 100,
                image: ''
            }
        ];

        await Product.insertMany(products);
        console.log(`✓ ${products.length} Plasto & Maru inspired products seeded`);

        console.log('\n✓ Seed complete! Srilaxmi Superstore is ready.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error.message);
        process.exit(1);
    }
};

seedData();
