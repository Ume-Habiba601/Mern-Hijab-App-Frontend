import { Link } from 'react-router-dom';
import ProductArt from './ProductArt';
import Stars from './Stars';
import { money } from '../config';

export default function ProductCard({ product: p }) {
  const sale = p.oldPrice > p.price;
  return (
    <Link to={`/product/${p._id}`} className="pcard">
      <div className="arch pcard-art">
        <ProductArt product={p} />
        {p.stock === 0 ? <span className="tag out">Sold out</span> : sale && <span className="tag">Sale</span>}
      </div>
      <div className="pcard-info">
        <h3>{p.name}</h3>
        <div className="swatches">
          {p.colors?.slice(0, 5).map((c) => <i key={c.name} title={c.name} style={{ background: c.hex }} />)}
        </div>
        <p className="price">
          {money(p.price)} {sale && <s>{money(p.oldPrice)}</s>}
        </p>
        {p.numReviews > 0 && <Stars value={p.rating} count={p.numReviews} />}
      </div>
    </Link>
  );
}
