import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { loadProducts } from '../data/excelLoader';

export default function Home() {
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'all';
  const query = searchParams.get('q') || '';
  const priceMin = searchParams.get('min') || '';
  const priceMax = searchParams.get('max') || '';

  React.useEffect(() => {
    let active = true;
    async function run() {
      try {
        setLoading(true);
        const data = await loadProducts();
        if (active) setProducts(data);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        if (active) setLoading(false);
      }
    }
    run();
    return () => {
      active = false;
    };
  }, []);

  const categories = React.useMemo(() => {
    const s = new Set(
      products
        .map((p) => String(p.category ?? '').trim())
        .filter((v) => v.length > 0)
    );
    return ['all', ...Array.from(s).sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const visible = React.useMemo(() => {
    let list = products;
    if (selectedCategory !== 'all') {
      list = list.filter((p) => String(p.category ?? '').trim() === selectedCategory);
    }
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((p) =>
        String(p.name ?? '').toLowerCase().includes(q) ||
        String(p.category ?? '').toLowerCase().includes(q)
      );
    }
    const min = priceMin ? Number(priceMin) : null;
    const max = priceMax ? Number(priceMax) : null;
    if (min != null && Number.isFinite(min)) {
      list = list.filter((p) => typeof p.price === 'number' && p.price >= min);
    }
    if (max != null && Number.isFinite(max)) {
      list = list.filter((p) => typeof p.price === 'number' && p.price <= max);
    }
    return list;
  }, [products, selectedCategory, query, priceMin, priceMax]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value == null || value === '' || value === 'all') next.delete(key); else next.set(key, value);
    setSearchParams(next);
  }

  function onCategoryChip(value) { updateParam('category', value); }
  function onQueryChange(e) { updateParam('q', e.target.value); }
  function onPriceMinChange(e) { updateParam('min', e.target.value); }
  function onPriceMaxChange(e) { updateParam('max', e.target.value); }

  return (
    <div>
      <div className="panel filters">
        <div>
          <div style={{ color: 'var(--muted)', marginBottom: 8 }}>Категорії</div>
          <div className="chip-row">
            {categories.map((c) => (
              <button key={c} className={`chip ${selectedCategory === c ? 'active' : ''}`} onClick={() => onCategoryChip(c)}>
                {c === 'all' ? 'Всі' : c}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ color: 'var(--muted)', marginBottom: 8 }}>Пошук</div>
          <input className="input" type="text" placeholder="Пошук по назві або категорії" value={query} onChange={onQueryChange} />
        </div>
        <div>
          <div style={{ color: 'var(--muted)', marginBottom: 8 }}>Ціна (від — до)</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input className="input" type="number" min="0" placeholder="Від" value={priceMin} onChange={onPriceMinChange} />
            <input className="input" type="number" min="0" placeholder="До" value={priceMax} onChange={onPriceMaxChange} />
          </div>
        </div>
      </div>

      {loading && <p style={{ marginTop: 16 }}>Завантаження…</p>}
      {!loading && error && (
        <div style={{ marginTop: 16, color: 'crimson' }}>Помилка: {error}</div>
      )}

      {!loading && !error && (
        <div className="card-grid" style={{ marginTop: 24 }}>
          {visible.map((p) => (
            <Link key={p.id} to={`/product/${encodeURIComponent(p.id)}`} className="card">
              <div className="card-img">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ color: '#748096' }}>Без зображення</div>
                )}
              </div>
              <div className="card-title">{p.name || 'Без назви'}</div>
              <div className="card-meta">{p.category || '—'}</div>
              <div className="card-price">{p.price != null ? `${p.price} ₴` : 'Ціна за запитом'}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

