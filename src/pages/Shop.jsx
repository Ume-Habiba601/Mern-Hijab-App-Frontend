import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { CATEGORIES } from '../config';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || 'newest';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const page = Number(params.get('page') || 1);

  const [data, setData] = useState({ products: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState(search);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get('/products', { params: { category, search, sort, minPrice, maxPrice, page, limit: 12 } })
      .then((r) => setData(r.data))
      .catch(() => setError('We could not load products. Check your connection and try again.'))
      .finally(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice, page]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <div className="container section tight">
      <h1 className="page-title">{category ? `${category} hijabs` : 'All hijabs'}</h1>

      <div className="filters">
        <form onSubmit={(e) => { e.preventDefault(); set('search', q.trim()); }} className="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or fabric" aria-label="Search hijabs" />
          <button className="btn small">Search</button>
        </form>
        <div className="chips">
          <button className={!category ? 'chip on' : 'chip'} onClick={() => set('category', '')}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c} className={category === c ? 'chip on' : 'chip'} onClick={() => set('category', c)}>{c}</button>
          ))}
        </div>
        <div className="filter-row">
          <label>Sort
            <select value={sort} onChange={(e) => set('sort', e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
          <label>Min price
            <input type="number" min="0" value={minPrice} onChange={(e) => set('minPrice', e.target.value)} />
          </label>
          <label>Max price
            <input type="number" min="0" value={maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
          </label>
          {(category || search || minPrice || maxPrice) && (
            <button className="link-btn" onClick={() => { setQ(''); setParams({}); }}>Clear filters</button>
          )}
        </div>
      </div>

      {error && <p className="alert">{error}</p>}
      {loading ? <p className="muted">Loading hijabs...</p> : data.products.length === 0 ? (
        <div className="empty">
          <h2>No hijabs match those filters</h2>
          <p>Try a different fabric, or clear the filters to see everything.</p>
        </div>
      ) : (
        <>
          <p className="muted count">{data.total} {data.total === 1 ? 'hijab' : 'hijabs'}</p>
          <div className="grid">{data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          {data.pages > 1 && (
            <div className="pager">
              <button className="btn ghost small" disabled={page <= 1} onClick={() => set('page', page - 1)}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn ghost small" disabled={page >= data.pages} onClick={() => set('page', page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
