import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { Drape } from '../components/ProductArt';
import { CATEGORIES } from '../config';

const TONES = { Chiffon: '#D8A7B1', Jersey: '#5A2A52', Silk: '#B88A44', Cotton: '#8FA68E', Instant: '#2F4F6B', Underscarf: '#C9B6DA' };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products', { params: { featured: true, limit: 8 } })
      .then((r) => setFeatured(r.data.products))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Everyday hijabs in colours you'll actually reach for.</h1>
            <p>Chiffon that drapes, jersey that stays put, silk for the nights that matter. Pick a colour, pick a fabric, and pay when it arrives at your door.</p>
            <div className="row">
              <Link className="btn" to="/shop">Shop all hijabs</Link>
              <Link className="btn ghost" to="/shop?sort=newest">See what's new</Link>
            </div>
          </div>
          <div className="hero-arches" aria-hidden="true">
            <div className="hero-arch a1"><Drape color="#8FA68E" id="h1" /></div>
            <div className="hero-arch a2"><Drape color="#6B2D5C" id="h2" /></div>
            <div className="hero-arch a3"><Drape color="#D8A7B1" id="h3" /></div>
          </div>
        </div>
      </section>

      <div className="promise">
        <div className="container">
          <span>Cash on delivery</span>
          <span>Free delivery over Rs. 5,000</span>
          <span>Track every order from your account</span>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <h2 className="sec-title">Start with the fabric</h2>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <Link key={c} to={`/shop?category=${c}`} className="cat">
                <div className="arch"><Drape color={TONES[c]} id={`c${c}`} /></div>
                <span>{c}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="sec-head">
            <h2 className="sec-title">Customer favourites</h2>
            <Link to="/shop" className="text-link">View everything</Link>
          </div>
          {loading ? <p className="muted">Loading hijabs...</p> : featured.length === 0 ? (
            <p className="muted">No featured products yet. Add some from the admin dashboard.</p>
          ) : (
            <div className="grid">{featured.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          )}
        </div>
      </section>

      <section className="guide">
        <div className="container guide-grid">
          <h2>Not sure which fabric to start with?</h2>
          <div>
            <h3>Chiffon</h3>
            <p>Light and flowy, with a soft drape. It slips a little, so wear it over an under cap and pin it once.</p>
          </div>
          <div>
            <h3>Jersey</h3>
            <p>Stretchy, grippy and forgiving. The easiest choice if you want to wrap it fast and not think about it again.</p>
          </div>
          <div>
            <h3>Silk and satin</h3>
            <p>A smooth sheen for weddings and dinners. Best for days when you'll style it once and keep it that way.</p>
          </div>
        </div>
      </section>
    </>
  );
}
