const EXISTING_ASSETS = new Set([
    '/assets/hero_panel.jpg',
    '/assets/cat_electrical.jpg',
    '/assets/prod_led_panel.jpg',
    '/assets/prod_copper_wire.jpg',
    '/assets/prod_isolator_mcb.jpg',
    '/assets/prod_water_tank.jpg',
    '/assets/prod_cpvc_pipe.jpg',
    '/assets/prod_brass_tap.jpg',
    '/assets/prod_float_valve.jpg',
    '/assets/prod_gi_elbow.jpg',
    '/assets/prod_ceiling_fan.jpg',
    '/assets/prod_modular_switch.jpg',
    '/assets/prod_shower_head.jpg',
    '/assets/prod_ball_valve.jpg',
]);

export function resolveProductImage(product) {
    if (!product) return '/assets/cat_electrical.jpg';
    if (product.image && EXISTING_ASSETS.has(product.image)) {
        return product.image;
    }

    const text = `${product.name || ''} ${product.image || ''}`.toLowerCase();

    if (product.category === 'electrical') {
        if (text.includes('wire') || text.includes('cable')) return '/assets/prod_copper_wire.jpg';
        if (text.includes('led') || text.includes('light') || text.includes('bulb') || text.includes('tube')) return '/assets/prod_led_panel.jpg';
        if (text.includes('mcb') || text.includes('rccb') || text.includes('isolator')) return '/assets/prod_isolator_mcb.jpg';
        if (text.includes('fan') && !text.includes('capacitor')) return '/assets/prod_ceiling_fan.jpg';
        if (text.includes('switch') || text.includes('socket') || text.includes('bell') || text.includes('regulator')) return '/assets/prod_modular_switch.jpg';
        if (text.includes('panel') || text.includes('board') || text.includes('capacitor')) return '/assets/hero_panel.jpg';
        return '/assets/cat_electrical.jpg';
    }

    // Plumbing
    if (text.includes('tank')) return '/assets/prod_water_tank.jpg';
    if (text.includes('pipe') || text.includes('cpvc') || text.includes('upvc') || text.includes('hose')) return '/assets/prod_cpvc_pipe.jpg';
    if (text.includes('ball valve') || text.includes('gate valve') || text.includes('check valve')) return '/assets/prod_ball_valve.jpg';
    if (text.includes('valve') || text.includes('float')) return '/assets/prod_float_valve.jpg';
    if (text.includes('shower') || text.includes('faucet') || text.includes('spray')) return '/assets/prod_shower_head.jpg';
    if (text.includes('elbow') || text.includes('tee') || text.includes('trap') || text.includes('coupling') || text.includes('gi')) return '/assets/prod_gi_elbow.jpg';
    return '/assets/prod_brass_tap.jpg';
}
