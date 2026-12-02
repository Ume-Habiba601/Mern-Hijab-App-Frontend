import { Link, useNavigate } from 'react-router-dom';
import ProductArt from '../components/ProductArt';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FREE_SHIPPING_OVER, money, shippingFor } from '../config';

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const shipping = shippingFor(subtotal);

  if (items.length === 0) {
    return (
      <div className="container empty">
        <h1>Your cart is empty</h1>
        <p>Add a hijab or two and they'll wait for you here.</p>
        <Link className="btn" to="/shop">Browse hijabs</Link>
      </div>
    );
  }

  return (
    <div className="container section tight">
      <h1 className="page-title">Your cart</h1>
      <div className="cart-grid">
        <div>
          {items.map((i) => (
            <div className="cart-row" key={i.key}>
              <Link to={`/product/${i.product}`} className="arch cart-art">
                <ProductArt product={{ _id: i.key, name: i.name, images: i.image ? [i.image] : [] }} color={i.hex} />
              </Link>
              <div className="cart-mid">
                <Link to={`/product/${i.product}`}><h3>{i.name}</h3></Link>
                <p className="muted">Colour: {i.color}</p>
                <button className="link-btn" onClick={() => remove(i.key)}>Remove</button>
              </div>
              <div className="qty">
                <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Fewer">-</button>
                <span>{i.qty}</span>
                <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="More">+</button>
              </div>
              <p className="price">{money(i.price * i.qty)}</p>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order summary</h2>
          <div className="sum-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div>
          {shipping > 0 && <p className="muted small-text">Add {money(FREE_SHIPPING_OVER - subtotal)} more for free delivery.</p>}
          <div className="sum-row total"><span>Total</span><span>{money(subtotal + shipping)}</span></div>
          <button className="btn full" onClick={() => nav(user ? '/checkout' : '/login', { state: { from: '/checkout' } })}>
            {user ? 'Continue to checkout' : 'Log in to checkout'}
          </button>
        </aside>
      </div>
    </div>
  );
}
