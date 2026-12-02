import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import ProductArt from '../components/ProductArt';
import { dateOf, money } from '../config';

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const [o, setO] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get(`/orders/${id}`).then((r) => setO(r.data)).catch((e) => setError(errMsg(e))); }, [id]);

  if (error) return <div className="container empty"><h1>We can't show this order</h1><p>{error}</p><Link className="btn" to="/orders">My orders</Link></div>;
  if (!o) return <div className="container section"><p className="muted">Loading order...</p></div>;

  const a = o.shippingAddress;
  return (
    <div className="container section tight narrow">
      {state?.placed && (
        <div className="success">
          <h2>Thank you, your order is placed</h2>
          <p>We'll confirm it and send it out. Keep {money(o.totalPrice)} ready for the courier.</p>
        </div>
      )}
      <h1 className="page-title">Order {o._id.slice(-6).toUpperCase()}</h1>
      <p className="muted">Placed on {dateOf(o.createdAt)}. Status: <span className={`status ${o.status}`}>{o.status}</span></p>

      <div className="list">
        {o.items.map((i, idx) => (
          <div className="order-item" key={idx}>
            <div className="arch cart-art small"><ProductArt product={{ _id: `${o._id}${idx}`, name: i.name, images: i.image ? [i.image] : [] }} /></div>
            <div><b>{i.name}</b><p className="muted">{i.color && `${i.color}, `}Qty {i.qty}</p></div>
            <b>{money(i.price * i.qty)}</b>
          </div>
        ))}
      </div>

      <div className="summary plain">
        <div className="sum-row"><span>Items</span><span>{money(o.itemsPrice)}</span></div>
        <div className="sum-row"><span>Delivery</span><span>{o.shippingPrice === 0 ? 'Free' : money(o.shippingPrice)}</span></div>
        <div className="sum-row total"><span>Total, {o.paymentMethod}</span><span>{money(o.totalPrice)}</span></div>
      </div>

      <h3>Delivering to</h3>
      <p>{a.fullName}<br />{a.address}, {a.city} {a.postalCode}<br />{a.phone}</p>
    </div>
  );
}
