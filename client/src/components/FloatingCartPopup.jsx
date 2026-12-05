import { useEffect, useState } from 'react';
import { ShoppingBag, ArrowRight, Check } from 'lucide-react';
import api from '../api/api';
import { getProductDiscount } from '../utils/discounts';

const FloatingCartPopup = ({ cart, cartCount, lastAddedAt, onOpenCart }) => {
    const [animate, setAnimate] = useState(false);
    const [showAddedPill, setShowAddedPill] = useState(false);
    const [discounts, setDiscounts] = useState([]);

    useEffect(() => {
        api.get('/discounts').then(res => setDiscounts(res.data || [])).catch(() => {});
    }, [lastAddedAt]);

    useEffect(() => {
        if (!lastAddedAt) return;
        setAnimate(true);
        setShowAddedPill(true);
        const t1 = setTimeout(() => setAnimate(false), 650);
        const t2 = setTimeout(() => setShowAddedPill(false), 2400);
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [lastAddedAt]);

    if (cartCount <= 0 && !showAddedPill) return null;

    const total = (cart?.items || []).reduce((sum, item) => {
        if (!item.productId) return sum;
        const { finalPrice } = getProductDiscount(item.productId, discounts);
        return sum + finalPrice * item.quantity;
    }, 0);

    return (
        <div className="floating-basket-wrap">
            {showAddedPill && (
                <div className="basket-added-pill">
                    <Check size={14} strokeWidth={2.5} /> Added to basket
                </div>
            )}

            <button
                type="button"
                className={`floating-basket-btn ${animate ? 'basket-bounce' : ''}`}
                onClick={onOpenCart}
                aria-label="Open shopping basket"
            >
                <span className="basket-icon-ring">
                    <ShoppingBag size={20} strokeWidth={2} />
                    <span className="basket-count">{cartCount}</span>
                </span>
                <span className="basket-text">
                    <strong>{cartCount} {cartCount === 1 ? 'item' : 'items'} in basket</strong>
                    <span>₹{total.toLocaleString('en-IN')} · View cart</span>
                </span>
                <ArrowRight size={18} className="basket-arrow" />
            </button>
        </div>
    );
};

export default FloatingCartPopup;
