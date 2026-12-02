import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { RequireAdmin, RequireLogin } from './components/Guards';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Auth from './pages/Auth';
import Admin from './pages/Admin';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<RequireLogin><Checkout /></RequireLogin>} />
          <Route path="/orders" element={<RequireLogin><Orders /></RequireLogin>} />
          <Route path="/orders/:id" element={<RequireLogin><OrderDetail /></RequireLogin>} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="*" element={
            <div className="container empty">
              <h1>We can't find that page</h1>
              <p>The link may be old, or the page has moved.</p>
              <Link className="btn" to="/shop">Browse hijabs</Link>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
