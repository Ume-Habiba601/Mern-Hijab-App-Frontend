import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { dateOf, money } from '../config';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.get('/orders/mine').then((r) => setOrders(r.data)).catch(() => setOrders([])); }, []);

  if (!orders) return <div className="container section"><p className="muted">Loading your orders...</p></div>;
  if (orders.length === 0) {
    return (
      <div className="container empty">
        <h1>No orders yet</h1>
        <p>When you place an order, you can follow it here.</p>
        <Link className="btn" to="/shop">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="container section tight">
      <h1 className="page-title">My orders</h1>
      <div className="list">
        {orders.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="order-row">
            <div>
              <b>Order {o._id.slice(-6).toUpperCase()}</b>
              <p className="muted">{dateOf(o.createdAt)}, {o.items.length} {o.items.length === 1 ? 'item' : 'items'}</p>
            </div>
            <span className={`status ${o.status}`}>{o.status}</span>
            <b>{money(o.totalPrice)}</b>
          </Link>
        ))}
      </div>
    </div>
  );
}
