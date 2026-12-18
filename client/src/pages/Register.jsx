import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import toast from 'react-hot-toast';
import AuthLiveBackground from '../components/AuthLiveBackground';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [emailOtp, setEmailOtp] = useState('');
    const [phoneOtp, setPhoneOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [demoPhoneOtp, setDemoPhoneOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (resendTimer <= 0) return;
        const id = setTimeout(() => setResendTimer((t) => t - 1), 1000);
        return () => clearTimeout(id);
    }, [resendTimer]);

    const handleSendOtp = async (e) => {
        if (e) e.preventDefault();
        setError('');
        if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
            setError('Enter name, email, 10-digit phone number, and password (min 6 chars).');
            return;
        }
        setLoading(true);
        try {
            const res = await api.post('/auth/send-otp', {
                email: email.trim(),
                phone: phone.trim(),
                purpose: 'register'
            });
            setOtpSent(true);
            setResendTimer(30);
            if (res.data.phoneOtpDemo) {
                setDemoPhoneOtp(res.data.phoneOtpDemo);
            }
            toast.success('OTPs sent! Check your email inbox.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not send OTP.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!emailOtp.trim() || !phoneOtp.trim()) {
            setError('Please enter both Email OTP and Phone OTP.');
            return;
        }
        setLoading(true);
        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password,
                emailOtp: emailOtp.trim(),
                phoneOtp: phoneOtp.trim()
            });
            toast.success('Account created! Welcome email sent.');
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <AuthLiveBackground />
            <div className="auth-shell">
                <aside className="auth-brand-panel">
                    <span className="auth-eyebrow">KALTAKUNTA · EST. 2014</span>
                    <h1>
                        Open your <em>trade &amp; retail</em> account.
                    </h1>
                    <p>
                        Verify your email and phone number once via OTP to unlock instant online ordering, live section discounts, and digital invoices.
                    </p>
                    <div className="auth-brand-pills">
                        <span>Email + Phone OTP</span>
                        <span>Wholesale &amp; Retail</span>
                        <span>Cash on Delivery</span>
                    </div>
                </aside>

                <div className="auth-card">
                    <div className="logo-section">
                        <div className="logo-mark">SL</div>
                        <h2>Create <em>account</em></h2>
                        <p>Verify email &amp; phone number to join</p>
                    </div>

                {error && <div className="error-msg">{error}</div>}

                {!otpSent ? (
                    <form onSubmit={handleSendOtp}>
                        <div className="form-group">
                            <label htmlFor="reg-name">Full Name</label>
                            <input id="reg-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-email">Email Address</label>
                            <input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-phone">Phone Number</label>
                            <input id="reg-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-password">Password</label>
                            <input id="reg-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" required />
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Sending OTPs...' : 'Send OTP (Email & Phone)'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', color: '#1e40af', marginBottom: '14px' }}>
                            Email OTP sent to <strong>{email}</strong>.
                            {demoPhoneOtp && (
                                <div style={{ marginTop: '4px' }}>
                                    Free Phone OTP (no SMS gateway): <strong>{demoPhoneOtp}</strong>
                                </div>
                            )}
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-email-otp">Email OTP</label>
                            <input id="reg-email-otp" type="text" value={emailOtp} onChange={(e) => setEmailOtp(e.target.value)} placeholder="6-digit Email OTP" maxLength={6} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="reg-phone-otp">Phone OTP</label>
                            <input id="reg-phone-otp" type="text" value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} placeholder="6-digit Phone OTP" maxLength={6} required />
                        </div>
                        <button type="submit" className="btn btn-accent btn-full" disabled={loading} style={{ marginBottom: '8px' }}>
                            {loading ? 'Verifying...' : 'Verify & Create Account'}
                        </button>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ flex: 1 }}
                                disabled={resendTimer > 0 || loading}
                                onClick={() => handleSendOtp()}
                            >
                                {resendTimer > 0 ? `Resend OTP (${resendTimer}s)` : 'Resend OTP'}
                            </button>
                            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setOtpSent(false)}>
                                Edit Details
                            </button>
                        </div>
                    </form>
                )}

                <p className="switch-link">
                    Already have an account?<Link to="/login">Sign In</Link>
                </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
