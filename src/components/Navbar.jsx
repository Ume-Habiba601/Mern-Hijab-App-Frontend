import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FREE_SHIPPING_OVER, STORE_NAME, money } from '../config';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const close = () => setOpen(false);

  return (
    <>
      <div className="topbar">Free delivery on orders over {money(FREE_SHIPPING_OVER)}. Pay when it arrives.</div>
      <header className="nav">
        <div className="container nav-row">
          <Link to="/" className="logo" onClick={close}>
            <svg width="22" height="28" viewBox="0 0 22 28" aria-hidden="true">
              <path d="M2 27V12C2 5 6 1 11 1s9 4 9 11v15z" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d="M7 27V13c0-3 1.7-5 4-5s4 2 4 5v14" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {STORE_NAME}
          </Link>

          <nav className={`links ${open ? 'open' : ''}`}>
            <NavLink to="/shop" onClick={close}>Shop</NavLink>
            {CATEGORY_LINKS.map((c) => (
              <NavLink key={c} to={`/shop?category=${c}`} onClick={close} className="sub">{c}</NavLink>
            ))}
            {user?.isAdmin && <NavLink to="/admin" onClick={close}>Dashboard</NavLink>}
            {user && <NavLink to="/orders" onClick={close}>My orders</NavLink>}
          </nav>

          <div className="nav-actions">
            {user ? (
              <button className="link-btn" onClick={() => { logout(); close(); nav('/'); }}>Log out</button>
            ) : (
              <Link to="/login" className="link-btn" onClick={close}>Log in</Link>
            )}
            <Link to="/cart" className="cart-btn" aria-label={`Cart, ${count} items`} onClick={close}>
              Cart <span className="badge">{count}</span>
            </Link>
            <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

const CATEGORY_LINKS = ['Chiffon', 'Jersey', 'Silk'];
