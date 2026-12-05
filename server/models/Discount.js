const mongoose = require('mongoose');

const discountSchema = new mongoose.Schema({
    section: {
        type: String,
        enum: ['all', 'electrical', 'plumbing'],
        required: true,
        unique: true
    },
    percentage: {
        type: Number,
        min: 0,
        max: 90,
        default: 0
    },
    extraDiscount: {
        type: Number,
        min: 0,
        max: 50,
        default: 0
    },
    popupEnabled: {
        type: Boolean,
        default: false
    },
    popupTitle: {
        type: String,
        trim: true,
        default: ''
    },
    popupMessage: {
        type: String,
        trim: true,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('Discount', discountSchema);
