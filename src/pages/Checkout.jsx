import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { money, shippingFor } from '../config';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ fullName: user?.name || '', phone: '', address: '', city: '', postalCode: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const shipping = shippingFor(subtotal);

  if (items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const change = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ product: i.product, qty: i.qty, color: i.color })),
        shippingAddress: { fullName: f.fullName, phone: f.phone, address: f.address, city: f.city, postalCode: f.postalCode },
        note: f.note,
      });
      nav(`/orders/${data._id}`, { state: { placed: true }, replace: true });
      clear();
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="container section tight">
      <h1 className="page-title">Checkout</h1>
      <div className="cart-grid">
        <form className="form" onSubmit={submit}>
          <h2>Delivery details</h2>
          <label>Full name<input name="fullName" value={f.fullName} onChange={change} required /></label>
          <label>Phone number<input name="phone" type="tel" value={f.phone} onChange={change} required /></label>
          <label>Address<input name="address" value={f.address} onChange={change} required /></label>
          <div className="two">
            <label>City<input name="city" value={f.city} onChange={change} required /></label>
            <label>Postal code (optional)<input name="postalCode" value={f.postalCode} onChange={change} /></label>
          </div>
          <label>Note for the courier (optional)<textarea name="note" rows="2" value={f.note} onChange={change} /></label>
          <div className="pay-box"><b>Cash on delivery.</b> You pay the courier when your order arrives.</div>
          {error && <p className="alert">{error}</p>}
          <button className="btn full" disabled={busy}>{busy ? 'Placing order...' : `Place order, ${money(subtotal + shipping)}`}</button>
        </form>

        <aside className="summary">
          <h2>Your items</h2>
          {items.map((i) => (
            <div className="sum-row" key={i.key}><span>{i.qty} x {i.name} ({i.color})</span><span>{money(i.price * i.qty)}</span></div>
          ))}
          <div className="sum-row"><span>Delivery</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(subtotal + shipping)}</span></div>
          <Link className="text-link" to="/cart">Edit cart</Link>
        </aside>
      </div>
    </div>
  );
}
