import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import ProductArt from '../components/ProductArt';
import Stars from '../components/Stars';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { dateOf, money } from '../config';

export default function ProductPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const toast = useToast();
  const nav = useNavigate();

  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [revError, setRevError] = useState('');

  const load = () =>
    api.get(`/products/${id}`)
      .then((r) => { setP(r.data); setColor((c) => c || r.data.colors?.[0] || { name: 'Default', hex: '#6B2D5C' }); })
      .catch((e) => setError(errMsg(e)));

  useEffect(() => { setP(null); setColor(null); setQty(1); setImgIdx(0); load(); }, [id]);

  if (error) return <div className="container empty"><h1>Product not found</h1><p>{error}</p><Link className="btn" to="/shop">Back to shop</Link></div>;
  if (!p) return <div className="container section"><p className="muted">Loading...</p></div>;

  const sale = p.oldPrice > p.price;
  const out = p.stock === 0;

  const addToCart = () => { add(p, color, qty); toast(`${p.name} (${color.name}) added to your cart`); };

  const submitReview = async (e) => {
    e.preventDefault();
    setRevError('');
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      setComment('');
      toast('Thanks, your review is live');
      load();
    } catch (err) { setRevError(errMsg(err)); }
  };

  return (
    <div className="container section tight">
      <div className="detail">
        <div>
          <div className="arch detail-art"><ProductArt product={p} color={color?.hex} image={p.images?.[imgIdx]} /></div>
          {p.images?.length > 1 && (
            <div className="thumbs">
              {p.images.map((src, i) => (
                <button key={src} className={i === imgIdx ? 'on' : ''} onClick={() => setImgIdx(i)} aria-label={`Photo ${i + 1}`}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <p className="muted"><Link to={`/shop?category=${p.category}`}>{p.category}</Link>{p.fabric && `, ${p.fabric}`}</p>
          <h1>{p.name}</h1>
          {p.numReviews > 0 && <Stars value={p.rating} count={p.numReviews} />}
          <p className="price big">{money(p.price)} {sale && <s>{money(p.oldPrice)}</s>}</p>
          <p className="desc">{p.description}</p>

          <div className="field-label">Colour: <b>{color?.name}</b></div>
          <div className="color-pick">
            {p.colors?.map((c) => (
              <button key={c.name} className={color?.name === c.name ? 'on' : ''} style={{ background: c.hex }} onClick={() => setColor(c)} aria-label={c.name} title={c.name} />
            ))}
          </div>

          {out ? <p className="alert">Sold out right now. Check back soon.</p> : (
            <>
              <p className="muted stock">{p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
              <div className="row">
                <div className="qty">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Fewer">-</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="More">+</button>
                </div>
                <button className="btn" onClick={addToCart}>Add to cart</button>
                <button className="btn ghost" onClick={() => { add(p, color, qty); nav('/cart'); }}>Buy now</button>
              </div>
            </>
          )}
        </div>
      </div>

      <section className="reviews">
        <h2>Reviews</h2>
        {p.reviews.length === 0 && <p className="muted">No reviews yet. Be the first to share how it wears.</p>}
        {p.reviews.map((r) => (
          <div className="review" key={r._id}>
            <Stars value={r.rating} />
            <p>{r.comment}</p>
            <small className="muted">{r.name}, {dateOf(r.createdAt)}</small>
          </div>
        ))}

        {user ? (
          <form className="form review-form" onSubmit={submitReview}>
            <h3>Write a review</h3>
            <label>Rating
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
              </select>
            </label>
            <label>Your review
              <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How does the fabric feel and drape?" />
            </label>
            {revError && <p className="alert">{revError}</p>}
            <button className="btn small">Post review</button>
          </form>
        ) : (
          <p className="muted"><Link className="text-link" to="/login" state={{ from: `/product/${id}` }}>Log in</Link> to write a review.</p>
        )}
      </section>
    </div>
  );
}
