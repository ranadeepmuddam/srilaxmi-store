const About = () => {
    return (
        <div className="page-container content-page">
            <h1>About Us</h1>
            <p className="lead">
                <strong>Srilaxmi Electrical and Engineering</strong> is a trusted name in Kaltakunta for all
                your electrical and plumbing needs. With over a decade of experience, we have been serving
                households, contractors, and businesses with quality products and exceptional service.
            </p>

            <div className="info-cards">
                <div className="info-card">
                    <div className="info-icon">🏪</div>
                    <h3>Our Store</h3>
                    <p>Located in the heart of Kaltakunta, easily accessible for all customers</p>
                </div>
                <div className="info-card">
                    <div className="info-icon">📅</div>
                    <h3>Established</h3>
                    <p>Serving the community with dedication for over 10 years</p>
                </div>
                <div className="info-card">
                    <div className="info-icon">🤝</div>
                    <h3>Trusted</h3>
                    <p>Building long-term relationships with customers and suppliers</p>
                </div>
            </div>

            <div className="form-card" style={{ marginTop: '32px' }}>
                <h2 style={{ marginBottom: '16px' }}>What We Offer</h2>
                <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
                    <p style={{ marginBottom: '12px' }}>
                        <strong>⚡ Electrical Items:</strong> LED bulbs, switches, wires, MCBs, distribution boards,
                        ceiling fan accessories, modular switches, cables, and all types of electrical fittings.
                    </p>
                    <p style={{ marginBottom: '12px' }}>
                        <strong>🔧 Plumbing Materials:</strong> CPVC/PVC pipes, ball valves, taps, pipe fittings,
                        water tanks, float valves, bathroom accessories, and complete plumbing solutions.
                    </p>
                    <p>
                        <strong>💼 Services:</strong> Expert consultation for electrical and plumbing projects,
                        bulk orders for contractors, and home delivery in Kaltakunta area.
                    </p>
                </div>
            </div>

            <div className="form-card" style={{ marginTop: '24px' }}>
                <h2 style={{ marginBottom: '16px' }}>📍 Visit Us</h2>
                <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
                    <p><strong>Address:</strong> Srilaxmi Electrical and Engineering, Kaltakunta</p>
                    <p><strong>Timings:</strong> Mon – Sat: 9:00 AM – 8:00 PM | Sunday: 10:00 AM – 2:00 PM</p>
                </div>
            </div>
        </div>
    );
};

export default About;
