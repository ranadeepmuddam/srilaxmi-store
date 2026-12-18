import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import AuthLiveBackground from '../components/AuthLiveBackground';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim() || !email.trim() || !phone.trim()) {
            setError('Name, email, and phone number are required.');
            return;
        }
        if (phone.replace(/\D/g, '').length < 10) {
            setError('Please enter a valid 10-digit phone number.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password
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
                        Create your account in seconds to unlock instant online ordering, live section discounts, and digital invoices.
                    </p>
                    <div className="auth-brand-pills">
                        <span>Instant Sign Up</span>
                        <span>Wholesale &amp; Retail</span>
                        <span>Cash on Delivery</span>
                    </div>
                </aside>

                <div className="auth-card">
                    <div className="logo-section">
                        <div className="logo-mark">SL</div>
                        <h2>Create <em>account</em></h2>
                        <p>Srilaxmi Electrical &amp; Engineering</p>
                    </div>

                    {error && <div className="error-msg">{error}</div>}

                    <form onSubmit={handleSubmit}>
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
                        <div className="form-group">
                            <label htmlFor="reg-confirm">Confirm Password</label>
                            <input id="reg-confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" required />
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="switch-link">
                        Already have an account?<Link to="/login">Sign In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
