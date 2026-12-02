import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, STATUSES, dateOf, money } from '../config';

const emptyForm = { name: '', description: '', price: '', oldPrice: '', category: CATEGORIES[0], fabric: '', stock: '', colors: '', images: '', featured: false };

const toForm = (p) => ({
  name: p.name, description: p.description, price: p.price, oldPrice: p.oldPrice || '', category: p.category,
  fabric: p.fabric, stock: p.stock, featured: p.featured,
  colors: (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '),
  images: (p.images || []).join('\n'),
});

const toPayload = (f) => ({
  name: f.name, description: f.description, price: Number(f.price), oldPrice: Number(f.oldPrice) || 0,
  category: f.category, fabric: f.fabric, stock: Number(f.stock), featured: f.featured,
  colors: f.colors.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [name, hex] = s.split(':').map((x) => x.trim());
    return { name, hex: hex || '#6B2D5C' };
  }),
  images: f.images.split('\n').map((s) => s.trim()).filter(Boolean),
});

export default function Admin() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="container section tight">
      <h1 className="page-title">Store dashboard</h1>
      <div className="tabs">
        {['overview', 'products', 'orders', 'customers'].map((t) => (
          <button key={t} className={tab === t ? 'tab on' : 'tab'} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'products' && <Products />}
      {tab === 'orders' && <OrdersTab />}
      {tab === 'customers' && <Customers />}
    </div>
  );
}

function Overview() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)); }, []);
  if (!s) return <p className="muted">Loading...</p>;
  return (
    <>
      <div className="stats">
        <div><span>{money(s.revenue)}</span><p>Revenue, cancelled orders excluded</p></div>
        <div><span>{s.orders}</span><p>Orders</p></div>
        <div><span>{s.products}</span><p>Products</p></div>
        <div><span>{s.users}</span><p>Customers</p></div>
      </div>
      <div className="two-col">
        <section>
          <h3>Latest orders</h3>
          {s.recentOrders.length === 0 && <p className="muted">No orders yet.</p>}
          {s.recentOrders.map((o) => (
            <div className="mini-row" key={o._id}>
              <span>{o.user?.name || 'Deleted user'}, {dateOf(o.createdAt)}</span>
              <span className={`status ${o.status}`}>{o.status}</span>
              <b>{money(o.totalPrice)}</b>
            </div>
          ))}
        </section>
        <section>
          <h3>Running low</h3>
          {s.lowStock.length === 0 && <p className="muted">Every product has more than 5 in stock.</p>}
          {s.lowStock.map((p) => (
            <div className="mini-row" key={p._id}><span>{p.name}</span><b>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</b></div>
          ))}
        </section>
      </div>
    </>
  );
}

function Products() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null); // null = hidden
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/products', { params: { limit: 50 } }).then((r) => setList(r.data.products));
  useEffect(() => { load(); }, []);

  const open = (p) => { setError(''); setEditId(p?._id || null); setForm(p ? toForm(p) : emptyForm); };
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.put(`/products/${editId}`, toPayload(form));
      else await api.post('/products', toPayload(form));
      toast(editId ? 'Product updated' : 'Product added');
      setForm(null);
      load();
    } catch (err) { setError(errMsg(err)); }
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    await api.delete(`/products/${p._id}`);
    toast('Product deleted');
    load();
  };

  return (
    <>
      <div className="sec-head">
        <h3>{list.length} products</h3>
        <button className="btn small" onClick={() => open(null)}>Add product</button>
      </div>

      {form && (
        <form className="form admin-form" onSubmit={save}>
          <h3>{editId ? 'Edit product' : 'New product'}</h3>
          <label>Name<input name="name" value={form.name} onChange={change} required /></label>
          <label>Description<textarea name="description" rows="3" value={form.description} onChange={change} /></label>
          <div className="two">
            <label>Price<input name="price" type="number" min="0" value={form.price} onChange={change} required /></label>
            <label>Old price (shows a Sale tag)<input name="oldPrice" type="number" min="0" value={form.oldPrice} onChange={change} /></label>
          </div>
          <div className="two">
            <label>Category
              <select name="category" value={form.category} onChange={change}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label>Fabric<input name="fabric" value={form.fabric} onChange={change} /></label>
          </div>
          <label>Stock<input name="stock" type="number" min="0" value={form.stock} onChange={change} required /></label>
          <label>Colours, as Name:#hex separated by commas
            <input name="colors" value={form.colors} onChange={change} placeholder="Dusty Rose:#D8A7B1, Sage:#8FA68E" />
          </label>
          <label>Image links, one per line (leave empty to use the fabric illustration)
            <textarea name="images" rows="3" value={form.images} onChange={change} />
          </label>
          <label className="check"><input name="featured" type="checkbox" checked={form.featured} onChange={change} /> Show on the home page</label>
          {error && <p className="alert">{error}</p>}
          <div className="row">
            <button className="btn small">Save product</button>
            <button type="button" className="btn ghost small" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p._id}>
                <td>{p.name}{p.featured && <small className="muted"> (home page)</small>}</td>
                <td>{p.category}</td>
                <td>{money(p.price)}</td>
                <td>{p.stock}</td>
                <td className="actions">
                  <button className="link-btn" onClick={() => open(p)}>Edit</button>
                  <button className="link-btn danger" onClick={() => del(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function OrdersTab() {
  const toast = useToast();
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.get('/orders').then((r) => setOrders(r.data)); }, []);

  const setStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      setOrders((list) => list.map((o) => (o._id === id ? { ...o, status: data.status } : o)));
      toast(`Order marked ${status}`);
    } catch (err) { toast(errMsg(err)); }
  };

  if (!orders) return <p className="muted">Loading...</p>;
  if (orders.length === 0) return <p className="muted">No orders yet. They will show up here as customers check out.</p>;

  return (
    <div className="list">
      {orders.map((o) => (
        <div className="admin-order" key={o._id}>
          <div className="ao-head">
            <div>
              <b>Order {o._id.slice(-6).toUpperCase()}</b>
              <p className="muted">{o.user?.name || 'Deleted user'}, {o.user?.email}, {dateOf(o.createdAt)}</p>
            </div>
            <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)} aria-label="Order status">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <ul>{o.items.map((i, idx) => <li key={idx}>{i.qty} x {i.name} {i.color && `(${i.color})`}</li>)}</ul>
          <p className="muted">
            Deliver to {o.shippingAddress.fullName}, {o.shippingAddress.address}, {o.shippingAddress.city}. Phone {o.shippingAddress.phone}.
            {o.note && ` Note: ${o.note}`}
          </p>
          <b>{money(o.totalPrice)}, {o.paymentMethod}</b>
        </div>
      ))}
    </div>
  );
}

function Customers() {
  const [users, setUsers] = useState(null);
  useEffect(() => { api.get('/admin/users').then((r) => setUsers(r.data)); }, []);
  if (!users) return <p className="muted">Loading...</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{dateOf(u.createdAt)}</td><td>{u.isAdmin ? 'Admin' : 'Customer'}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
