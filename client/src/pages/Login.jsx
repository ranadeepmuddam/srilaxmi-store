import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import toast from 'react-hot-toast';
import AuthLiveBackground from '../components/AuthLiveBackground';

const Login = () => {
    const [mode, setMode] = useState('password'); // 'password' | 'otp' | 'forgot'
    const [otpType, setOtpType] = useState('email'); // 'email' | 'phone'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [identifier, setIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [demoPhoneOtp, setDemoPhoneOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, loginWithOtp } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (resendTimer <= 0) return;
        const id = setTimeout(() => setResendTimer((t) => t - 1), 1000);
        return () => clearTimeout(id);
    }, [resendTimer]);

    const handlePasswordLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSendLoginOtp = async (e) => {
        if (e) e.preventDefault();
        setError('');
        if (!identifier.trim()) {
            setError(`Please enter your ${otpType === 'email' ? 'email address' : 'phone number'}.`);
            return;
        }
        setLoading(true);
        try {
            const res = await api.post('/auth/send-otp', {
                identifier: identifier.trim(),
                type: otpType,
                purpose: mode === 'forgot' ? 'reset' : 'login'
            });
            setOtpSent(true);
            setResendTimer(30);
            setDemoPhoneOtp(res.data.phoneOtpDemo || '');
            toast.success(otpType === 'email' ? 'OTP sent to your email!' : 'Phone OTP generated!');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        if (newPassword.length < 6) {
            setError('New password must be at least 6 characters.');
            return;
        }
        setLoading(true);
        try {
            const res = await api.post('/auth/reset-password', {
                identifier: identifier.trim(),
                type: otpType,
                otp: otp.trim(),
                newPassword
            });
            toast.success(res.data.message || 'Password updated!');
            setMode('password');
            setOtpSent(false);
            setOtp('');
            setNewPassword('');
            if (otpType === 'email') setEmail(identifier.trim());
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyLoginOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await loginWithOtp(identifier.trim(), otpType, otp.trim());
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP.');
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
                        Electrical &amp; Plumbing, <em>stocked right.</em>
                    </h1>
                    <p>
                        Sign in to browse 74+ ISI-marked wires, MCBs, modular switches, water tanks, and CPVC fittings with live trade &amp; retail pricing.
                    </p>
                    <div className="auth-brand-pills">
                        <span>100% Genuine ISI</span>
                        <span>Same-Day Local Delivery</span>
                        <span>GST Invoice</span>
                    </div>
                </aside>

                <div className="auth-card">
                    <div className="logo-section">
                        <div className="logo-mark">SL</div>
                        <h2>Welcome <em>back</em></h2>
                        <p>Srilaxmi Electrical &amp; Engineering</p>
                    </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
                    <button
                        type="button"
                        className={`btn btn-sm ${mode === 'password' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1 }}
                        onClick={() => { setMode('password'); setError(''); }}
                    >
                        Password
                    </button>
                    <button
                        type="button"
                        className={`btn btn-sm ${mode === 'otp' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1 }}
                        onClick={() => { setMode('otp'); setError(''); }}
                    >
                        OTP (Email / Phone)
                    </button>
                </div>

                {error && <div className="error-msg">{error}</div>}

                {mode === 'password' ? (
                    <form onSubmit={handlePasswordLogin}>
                        <div className="form-group">
                            <label htmlFor="login-email">Email Address</label>
                            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required />
                        </div>
                        <div className="form-group" style={{ marginBottom: '10px' }}>
                            <label htmlFor="login-password">Password</label>
                            <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                        </div>
                        <div style={{ textAlign: 'right', marginBottom: '16px' }}>
                            <button
                                type="button"
                                onClick={() => { setMode('forgot'); setOtpSent(false); setError(''); setOtp(''); }}
                                style={{ background: 'none', color: 'var(--accent)', fontSize: '13px', fontWeight: 600 }}
                            >
                                Forgot password?
                            </button>
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>
                ) : !otpSent ? (
                    <form onSubmit={handleSendLoginOtp}>
                        <div className="form-group">
                            <label>{mode === 'forgot' ? 'Reset via' : 'Verify via'}</label>
                            <select value={otpType} onChange={(e) => { setOtpType(e.target.value); setIdentifier(''); setError(''); }}>
                                <option value="email">Email OTP</option>
                                <option value="phone">Phone Number OTP</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>{otpType === 'email' ? 'Email Address' : 'Phone Number'}</label>
                            <input
                                type={otpType === 'email' ? 'email' : 'tel'}
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder={otpType === 'email' ? 'your@email.com' : '10-digit mobile number'}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Sending OTP...' : (mode === 'forgot' ? 'Send Reset OTP' : 'Send Login OTP')}
                        </button>
                    </form>
                ) : mode === 'forgot' ? (
                    <form onSubmit={handleResetPassword}>
                        {demoPhoneOtp && (
                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', color: '#1e40af', marginBottom: '14px' }}>
                                Free Phone OTP: <strong>{demoPhoneOtp}</strong>
                            </div>
                        )}
                        <div className="form-group">
                            <label>Enter 6-Digit OTP</label>
                            <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit OTP" maxLength={6} required />
                        </div>
                        <div className="form-group">
                            <label>New Password</label>
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 6 characters" required />
                        </div>
                        <button type="submit" className="btn btn-accent btn-full" disabled={loading} style={{ marginBottom: '8px' }}>
                            {loading ? 'Updating...' : 'Update Password'}
                        </button>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} disabled={resendTimer > 0 || loading} onClick={() => handleSendLoginOtp()}>
                                {resendTimer > 0 ? `Resend (${resendTimer}s)` : 'Resend OTP'}
                            </button>
                            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setOtpSent(false)}>
                                Back
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyLoginOtp}>
                        {demoPhoneOtp && (
                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', color: '#1e40af', marginBottom: '14px' }}>
                                Free Phone OTP: <strong>{demoPhoneOtp}</strong>
                            </div>
                        )}
                        <div className="form-group">
                            <label>Enter 6-Digit OTP</label>
                            <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit OTP" maxLength={6} required />
                        </div>
                        <button type="submit" className="btn btn-accent btn-full" disabled={loading} style={{ marginBottom: '8px' }}>
                            {loading ? 'Verifying...' : 'Verify & Sign In'}
                        </button>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} disabled={resendTimer > 0 || loading} onClick={() => handleSendLoginOtp()}>
                                {resendTimer > 0 ? `Resend (${resendTimer}s)` : 'Resend OTP'}
                            </button>
                            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setOtpSent(false)}>
                                Change
                            </button>
                        </div>
                    </form>
                )}

                <p className="switch-link">
                    Don't have an account?<Link to="/register">Sign Up</Link>
                </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
