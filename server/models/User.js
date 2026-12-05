const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        trim: true,
        default: ''
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    isPhoneVerified: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ['admin', 'customer'],
        default: 'customer'
    },
    address: {
        name: String,
        email: String,
        phone: String,
        pincode: String,
        location: String
    },
    lastLogin: {
        type: Date
    },
    activities: [{
        action: String,
        timestamp: { type: Date, default: Date.now },
        details: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
