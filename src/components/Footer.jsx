import { Link } from 'react-router-dom';
import { CATEGORIES, STORE_NAME } from '../config';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container foot-grid">
        <div>
          <h3>{STORE_NAME}</h3>
          <p>Hijabs made to be worn every day, in colours that go with more than one outfit.</p>
        </div>
        <div>
          <h4>Shop</h4>
          {CATEGORIES.map((c) => <Link key={c} to={`/shop?category=${c}`}>{c}</Link>)}
        </div>
        <div>
          <h4>Your account</h4>
          <Link to="/orders">Track an order</Link>
          <Link to="/cart">Your cart</Link>
          <Link to="/login">Log in</Link>
        </div>
        <div>
          <h4>Delivery</h4>
          <p>Cash on delivery on every order. We confirm your order from your account page as soon as it ships.</p>
        </div>
      </div>
      <div className="container foot-base">© {new Date().getFullYear()} {STORE_NAME}</div>
    </footer>
  );
}
