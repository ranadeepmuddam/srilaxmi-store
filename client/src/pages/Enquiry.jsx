import { useState } from 'react';
import api from '../api/api';
import toast from 'react-hot-toast';

const Enquiry = () => {
    const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/enquiry', form);
            setSubmitted(true);
            toast.success('Enquiry submitted! We will contact you soon.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit enquiry');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="page-container form-page">
                <div className="form-card">
                    <div className="success-message">
                        <div className="success-icon">✅</div>
                        <h3>Enquiry Submitted!</h3>
                        <p>Thank you for reaching out. Our team will contact you shortly.</p>
                        <button
                            className="btn btn-primary"
                            style={{ marginTop: '20px' }}
                            onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', message: '' }); }}
                        >
                            Submit Another Enquiry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container form-page">
            <div className="form-card">
                <h1>📩 Send an Enquiry</h1>
                <p className="form-desc">
                    Have questions about our products or services? Fill out the form below and our team will get back to you.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="enquiry-name">Your Name</label>
                        <input
                            id="enquiry-name"
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="enquiry-email">Email Address</label>
                        <input
                            id="enquiry-email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="your@email.com"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="enquiry-phone">Phone Number</label>
                        <input
                            id="enquiry-phone"
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="Enter your phone number"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="enquiry-message">Message</label>
                        <textarea
                            id="enquiry-message"
                            name="message"
                            value={form.message}
                            onChange={handleChange}
                            placeholder="Tell us what you're looking for..."
                            required
                        ></textarea>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Enquiry;
