// Zero-image, GPU-only architectural schematic background (< 2KB, instant paint)
const AuthLiveBackground = () => {
    return (
        <div className="auth-schematic-bg" aria-hidden="true">
            <div className="auth-schematic-grid" />
            <svg className="auth-schematic-lines" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
                {/* Architectural electrical & plumbing circuit traces */}
                <path className="trace trace-1" d="M0,180 H340 L390,230 H760 L820,170 H1200" />
                <path className="trace trace-2" d="M0,620 H280 L340,560 H840 L900,620 H1200" />
                <path className="trace trace-3" d="M220,0 V260 L270,310 V800" />
                <path className="trace trace-4" d="M980,0 V490 L930,540 V800" />
                {/* Junction nodes */}
                <circle className="node" cx="340" cy="180" r="4" />
                <circle className="node" cx="820" cy="170" r="4" />
                <circle className="node" cx="340" cy="560" r="4" />
                <circle className="node" cx="900" cy="620" r="4" />
            </svg>
        </div>
    );
};

export default AuthLiveBackground;
