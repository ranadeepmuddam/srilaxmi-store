import { useEffect, useState } from 'react';

const ITEMS = [
    { src: '/assets/prod_copper_wire.jpg', label: 'Copper Wire',   x: '6%',  y: '10%', size: 120, dur: '16s', delay: '0s',   depth: 1.2 },
    { src: '/assets/prod_brass_tap.jpg',   label: 'Brass Tap',     x: '80%', y: '12%', size: 130, dur: '19s', delay: '-3s',  depth: 1.5 },
    { src: '/assets/prod_led_panel.jpg',   label: 'LED Panel',     x: '14%', y: '68%', size: 115, dur: '18s', delay: '-5s',  depth: 1.1 },
    { src: '/assets/prod_water_tank.jpg',  label: 'Water Tank',    x: '76%', y: '64%', size: 135, dur: '21s', delay: '-2s',  depth: 1.4 },
    { src: '/assets/prod_isolator_mcb.jpg',label: 'MCB Isolator',  x: '24%', y: '34%', size: 95,  dur: '15s', delay: '-7s',  depth: 0.9 },
    { src: '/assets/prod_cpvc_pipe.jpg',   label: 'CPVC Pipe',     x: '68%', y: '36%', size: 105, dur: '17s', delay: '-4s',  depth: 1.0 },
    { src: '/assets/prod_float_valve.jpg', label: 'Float Valve',   x: '4%',  y: '40%', size: 100, dur: '20s', delay: '-6s',  depth: 1.3 },
    { src: '/assets/prod_gi_elbow.jpg',    label: 'GI Elbow',      x: '86%', y: '42%', size: 95,  dur: '16s', delay: '-1s',  depth: 1.2 },
    { src: '/assets/cat_electrical.jpg',   label: 'Switch Board',  x: '44%', y: '6%',  size: 105, dur: '22s', delay: '-8s',  depth: 0.8 },
    { src: '/assets/hero_panel.jpg',       label: 'Dist. Panel',   x: '46%', y: '78%', size: 115, dur: '19s', delay: '-4s',  depth: 1.1 },
];

const AuthLiveBackground = () => {
    const [mouse, setMouse] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const onMove = (e) => {
            const nx = (e.clientX / window.innerWidth - 0.5) * 24;
            const ny = (e.clientY / window.innerHeight - 0.5) * 24;
            setMouse({ x: nx, y: ny });
        };
        window.addEventListener('mousemove', onMove);
        return () => window.removeEventListener('mousemove', onMove);
    }, []);

    return (
        <div className="auth-live-bg" aria-hidden="true">
            <div className="auth-live-grid" />
            {ITEMS.map((item, idx) => (
                <div
                    key={idx}
                    className="auth-float-tile"
                    style={{
                        left: item.x,
                        top: item.y,
                        width: `${item.size}px`,
                        height: `${item.size}px`,
                        animationDuration: item.dur,
                        animationDelay: item.delay,
                        transform: `translate3d(${(mouse.x * item.depth).toFixed(1)}px, ${(mouse.y * item.depth).toFixed(1)}px, 0)`,
                    }}
                >
                    <img src={item.src} alt="" />
                </div>
            ))}
        </div>
    );
};

export default AuthLiveBackground;
