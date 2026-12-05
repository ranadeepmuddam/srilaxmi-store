import { useRef, useState } from 'react';

const TiltCard = ({ children, className = '', onClick, maxTilt = 7 }) => {
    const cardRef = useRef(null);
    const [style, setStyle] = useState({});
    const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

    const handleMouseMove = (e) => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        const rotateY = (px - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - py) * maxTilt * 2;

        setStyle({
            transform: `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`,
            transition: 'transform 80ms ease-out',
        });
        setGlare({
            x: (px * 100).toFixed(1),
            y: (py * 100).toFixed(1),
            opacity: 1,
        });
    };

    const handleMouseLeave = () => {
        setStyle({
            transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
            transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        });
        setGlare((prev) => ({ ...prev, opacity: 0 }));
    };

    return (
        <div
            ref={cardRef}
            className={`tilt-card ${className}`}
            style={style}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
        >
            <div
                className="tilt-glare"
                style={{
                    opacity: glare.opacity,
                    background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(245, 158, 11, 0.14), transparent 60%)`,
                }}
            />
            {children}
        </div>
    );
};

export default TiltCard;
