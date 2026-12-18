const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Otp = require('../models/Otp');
const sendEmail = require('../utils/sendEmail');
const { verifyToken } = require('../middleware/auth');

const hashOtp = (code) => crypto.createHash('sha256').update(String(code).trim()).digest('hex');
const generateOtp = () => String(crypto.randomInt(100000, 1000000));
const normalizePhone = (phone) => String(phone || '').replace(/\D/g, '').slice(-10);

async function verifyOtpCode({ identifier, type, purpose, code }) {
    const record = await Otp.findOne({
        identifier: identifier.trim().toLowerCase(),
        type,
        purpose
    }).sort({ createdAt: -1 });

    if (!record) {
        return { ok: false, message: `No active ${type} OTP found. Please request a new OTP.` };
    }
    if (record.expiresAt < new Date()) {
        await Otp.deleteOne({ _id: record._id });
        return { ok: false, message: `${type.toUpperCase()} OTP expired. Please request a new one.` };
    }
    if (record.attempts >= 5) {
        await Otp.deleteOne({ _id: record._id });
        return { ok: false, message: `Too many wrong ${type} OTP attempts. Please request a new OTP.` };
    }
    if (record.codeHash !== hashOtp(code)) {
        record.attempts += 1;
        await record.save();
        return { ok: false, message: `Invalid ${type} OTP.` };
    }
    await Otp.deleteMany({ identifier: identifier.trim().toLowerCase(), type, purpose });
    return { ok: true };
}

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
    try {
        const { email, phone, identifier, type, purpose = 'register' } = req.body;
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (purpose === 'register') {
            if (!email || !phone) {
                return res.status(400).json({ message: 'Both email and phone number are required.' });
            }
            const cleanEmail = email.trim().toLowerCase();
            const cleanPhone = normalizePhone(phone);
            if (cleanPhone.length < 10) {
                return res.status(400).json({ message: 'Please enter a valid 10-digit phone number.' });
            }
            const existing = await User.findOne({ $or: [{ email: cleanEmail }, { phone: cleanPhone }] });
            if (existing) {
                return res.status(400).json({ message: 'An account with this email or phone number already exists.' });
            }

            const emailOtp = generateOtp();
            const phoneOtp = generateOtp();

            await Otp.deleteMany({ identifier: { $in: [cleanEmail, cleanPhone] }, purpose: 'register' });
            await Otp.create([
                { identifier: cleanEmail, type: 'email', purpose: 'register', codeHash: hashOtp(emailOtp), expiresAt },
                { identifier: cleanPhone, type: 'phone', purpose: 'register', codeHash: hashOtp(phoneOtp), expiresAt }
            ]);

            // Fire-and-forget email so /send-otp responds in <150ms
            sendEmail({
                email: cleanEmail,
                subject: 'Your Srilaxmi Store Verification OTP',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px;">
                        <h2 style="color: #0f172a;">Verify your email</h2>
                        <p style="color: #475569;">Use the 6-digit OTP below to complete your Srilaxmi Electrical &amp; Engineering account registration:</p>
                        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8; padding: 14px 20px; background: #eff6ff; border-radius: 8px; text-align: center; margin: 16px 0;">
                            ${emailOtp}
                        </div>
                        <p style="color: #64748b; font-size: 13px;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
                    </div>
                `
            }).catch(err => console.error('Register OTP email error:', err.message));

            return res.json({
                message: 'OTPs sent! Check your email inbox for Email OTP.',
                phoneOtpDemo: phoneOtp
            });
        }

        // Login or Password Reset OTP
        if (!identifier || !['email', 'phone'].includes(type)) {
            return res.status(400).json({ message: 'Provide email or phone number and type.' });
        }

        const otpPurpose = purpose === 'reset' ? 'reset' : 'login';
        const cleanId = type === 'phone' ? normalizePhone(identifier) : identifier.trim().toLowerCase();
        const user = await User.findOne(type === 'phone' ? { phone: cleanId } : { email: cleanId });
        if (!user) {
            return res.status(404).json({ message: `No account found with that ${type}.` });
        }

        const otp = generateOtp();
        await Otp.deleteMany({ identifier: cleanId, type, purpose: otpPurpose });
        await Otp.create({ identifier: cleanId, type, purpose: otpPurpose, codeHash: hashOtp(otp), expiresAt });

        if (type === 'email') {
            const subject = otpPurpose === 'reset'
                ? 'Reset Your Srilaxmi Store Password (OTP)'
                : 'Your Srilaxmi Store Login OTP';
            const titleText = otpPurpose === 'reset'
                ? `Hi ${user.name}, use this OTP to reset your password:`
                : `Your 6-digit login OTP for Srilaxmi Electrical &amp; Engineering is:`;

            sendEmail({
                email: cleanId,
                subject,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px;">
                        <h2 style="color: #0f172a;">Hi ${user.name},</h2>
                        <p style="color: #475569;">${titleText}</p>
                        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8; padding: 14px 20px; background: #eff6ff; border-radius: 8px; text-align: center; margin: 16px 0;">
                            ${otp}
                        </div>
                        <p style="color: #64748b; font-size: 13px;">Valid for 10 minutes. Do not share this code.</p>
                    </div>
                `
            }).catch(err => console.error('Login/Reset OTP email error:', err.message));
            return res.json({ message: `${otpPurpose === 'reset' ? 'Reset' : 'Login'} OTP sent to your email.` });
        }

        return res.json({
            message: 'Phone OTP generated.',
            phoneOtpDemo: otp
        });
    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({ message: 'Failed to send OTP.' });
    }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, password, emailOtp, phoneOtp } = req.body;

        if (!name || !email || !phone || !password || !emailOtp || !phoneOtp) {
            return res.status(400).json({ message: 'All fields including Email OTP and Phone OTP are required.' });
        }

        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = normalizePhone(phone);

        const existingUser = await User.findOne({ $or: [{ email: cleanEmail }, { phone: cleanPhone }] });
        if (existingUser) {
            return res.status(400).json({ message: 'Email or phone number already registered.' });
        }

        const emailCheck = await verifyOtpCode({ identifier: cleanEmail, type: 'email', purpose: 'register', code: emailOtp });
        if (!emailCheck.ok) return res.status(400).json({ message: emailCheck.message });

        const phoneCheck = await verifyOtpCode({ identifier: cleanPhone, type: 'phone', purpose: 'register', code: phoneOtp });
        if (!phoneCheck.ok) return res.status(400).json({ message: phoneCheck.message });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name: name.trim(),
            email: cleanEmail,
            phone: cleanPhone,
            password: hashedPassword,
            isEmailVerified: true,
            isPhoneVerified: true,
            role: 'customer',
            lastLogin: Date.now(),
            activities: [{ action: 'Registered', details: 'Verified email & phone via OTP' }]
        });

        sendEmail({
            email: user.email,
            subject: `Welcome to Srilaxmi Electrical & Engineering, ${user.name}!`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px;">
                    <h2 style="color: #0f172a; margin-bottom: 8px;">Welcome, ${user.name}!</h2>
                    <p style="color: #475569; font-size: 15px; line-height: 1.6;">
                        Hi <strong>${user.name}</strong>, thank you for creating your account with <strong>Srilaxmi Electrical &amp; Engineering (Kaltakunta)</strong>.
                    </p>
                    <p style="color: #475569; font-size: 15px; line-height: 1.6;">
                        Your email and phone number (${user.phone}) are now verified. You can browse ISI-marked electrical wires, MCBs, modular switches, water tanks, and plumbing materials, and place Cash on Delivery orders anytime.
                    </p>
                    <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
                        Warm regards,<br/>
                        <strong>Srilaxmi Electrical &amp; Engineering</strong><br/>
                        Kaltakunta
                    </p>
                </div>
            `
        }).catch(err => console.error('Welcome email error:', err.message));

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});

// POST /api/auth/login (Password)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password.' });
        }

        user.lastLogin = Date.now();
        user.activities.push({ action: 'Login', details: 'User logged in with password' });
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error.' });
    }
});

// POST /api/auth/login-otp (OTP Login via Email or Phone)
router.post('/login-otp', async (req, res) => {
    try {
        const { identifier, type, otp } = req.body;
        if (!identifier || !['email', 'phone'].includes(type) || !otp) {
            return res.status(400).json({ message: 'Identifier, type, and OTP are required.' });
        }

        const cleanId = type === 'phone' ? normalizePhone(identifier) : identifier.trim().toLowerCase();
        const check = await verifyOtpCode({ identifier: cleanId, type, purpose: 'login', code: otp });
        if (!check.ok) return res.status(400).json({ message: check.message });

        const user = await User.findOne(type === 'phone' ? { phone: cleanId } : { email: cleanId });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        user.lastLogin = Date.now();
        user.activities.push({ action: 'Login', details: `User logged in via ${type} OTP` });
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        });
    } catch (error) {
        console.error('OTP login error:', error);
        res.status(500).json({ message: 'Server error.' });
    }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
    try {
        const { identifier, type, otp, newPassword } = req.body;
        if (!identifier || !['email', 'phone'].includes(type) || !otp || !newPassword) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        if (String(newPassword).length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters.' });
        }

        const cleanId = type === 'phone' ? normalizePhone(identifier) : identifier.trim().toLowerCase();
        const check = await verifyOtpCode({ identifier: cleanId, type, purpose: 'reset', code: otp });
        if (!check.ok) return res.status(400).json({ message: check.message });

        const user = await User.findOne(type === 'phone' ? { phone: cleanId } : { email: cleanId });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.activities.push({ action: 'Password Reset', details: `Password reset via ${type} OTP` });
        await user.save();

        res.json({ message: 'Password updated successfully! You can now sign in.' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Failed to reset password.' });
    }
});

// GET /api/auth/me
router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.json({ user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, address: user.address } });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// PUT /api/auth/me/address
router.put('/me/address', verifyToken, async (req, res) => {
    try {
        const { name, email, phone, pincode, location } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { address: { name, email, phone, pincode, location } },
            { new: true }
        ).select('-password');
        res.json({ message: 'Address updated successfully.', address: user.address });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// GET /api/auth/users (Admin only)
router.get('/users', verifyToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin only.' });
        }
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
});

module.exports = router;
