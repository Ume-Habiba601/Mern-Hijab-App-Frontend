// Change these in one place. Keep the shipping values the same as backend/.env
export const STORE_NAME = 'Hayaa Hijabs';
export const CURRENCY = 'Rs.';
export const FREE_SHIPPING_OVER = 5000;
export const SHIPPING_FEE = 250;
export const CATEGORIES = ['Chiffon', 'Jersey', 'Silk', 'Cotton', 'Instant', 'Underscarf'];
export const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export const money = (n) => `${CURRENCY} ${Number(n || 0).toLocaleString('en-US')}`;
export const shippingFor = (subtotal) => (subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE);
export const dateOf = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
