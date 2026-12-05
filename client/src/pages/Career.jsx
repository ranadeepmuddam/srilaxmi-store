import { Link } from 'react-router-dom';

const Career = () => {
    return (
        <div className="page-container content-page">
            <h1>Career Opportunities</h1>
            <p className="lead">
                Join the Srilaxmi Electrical and Engineering family! We are always looking for
                dedicated individuals who are passionate about serving customers and growing with us.
            </p>

            <div className="info-cards">
                <div className="info-card">
                    <div className="info-icon">👨‍💼</div>
                    <h3>Sales Executive</h3>
                    <p>Help customers find the right electrical and plumbing products</p>
                </div>
                <div className="info-card">
                    <div className="info-icon">📦</div>
                    <h3>Store Manager</h3>
                    <p>Manage inventory, staff, and daily store operations</p>
                </div>
                <div className="info-card">
                    <div className="info-icon">🚚</div>
                    <h3>Delivery Associate</h3>
                    <p>Ensure timely delivery of products to our customers</p>
                </div>
            </div>

            <div className="form-card" style={{ marginTop: '32px' }}>
                <h2 style={{ marginBottom: '16px' }}>Why Work With Us?</h2>
                <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
                    <p style={{ marginBottom: '8px' }}>✅ Competitive salary and benefits</p>
                    <p style={{ marginBottom: '8px' }}>✅ Friendly and supportive work environment</p>
                    <p style={{ marginBottom: '8px' }}>✅ Growth opportunities within the company</p>
                    <p style={{ marginBottom: '8px' }}>✅ Fixed working hours with weekly off</p>
                    <p>✅ Training and skill development programs</p>
                </div>
            </div>

            <div className="form-card" style={{ marginTop: '24px' }}>
                <h2 style={{ marginBottom: '16px' }}>📩 Apply Now</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    Interested in joining our team? Send us your details through our enquiry form and we'll get in touch!
                </p>
                <Link to="/enquiry" className="btn btn-primary">
                    Submit Your Application →
                </Link>
            </div>
        </div>
    );
};

export default Career;
