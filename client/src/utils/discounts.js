export function getProductDiscount(product, discounts = []) {
    if (!product || !Array.isArray(discounts) || discounts.length === 0) {
        return { pct: 0, finalPrice: product?.price || 0 };
    }
    const allRule = discounts.find((d) => d.section === 'all');
    const catRule = discounts.find((d) => d.section === product.category);
    let totalPct = 0;
    if (allRule) {
        totalPct += allRule.percentage || 0;
        if (allRule.popupEnabled) totalPct += allRule.extraDiscount || 0;
    }
    if (catRule) {
        totalPct += catRule.percentage || 0;
        if (catRule.popupEnabled) totalPct += catRule.extraDiscount || 0;
    }
    totalPct = Math.min(90, Math.max(0, totalPct));
    const finalPrice = Math.round(product.price * (1 - totalPct / 100));
    return { pct: totalPct, finalPrice };
}

export function getActivePopup(discounts = []) {
    if (!Array.isArray(discounts)) return null;
    return discounts.find((d) => d.popupEnabled && (d.extraDiscount > 0 || d.popupMessage || d.popupTitle)) || null;
}
