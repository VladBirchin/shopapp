import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { loadProducts } from '../data/excelLoader';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let active = true;
    async function run() {
      try {
        setLoading(true);
        const data = await loadProducts();
        const found = data.find((p) => String(p.id) === String(id));
        if (active) setProduct(found || null);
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
  }, [id]);

  return (
    <div className="container">
      <Link to="/" style={{ textDecoration: 'none', color: 'var(--muted)' }}>← До каталогу</Link>
      {loading && <p style={{ marginTop: 16 }}>Завантаження…</p>}
      {!loading && error && (
        <div style={{ marginTop: 16, color: 'crimson' }}>Помилка: {error}</div>
      )}
      {!loading && !error && !product && (
        <div style={{ marginTop: 16 }}>Товар не знайдено.</div>
      )}

      {!loading && !error && product && (
        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div className="panel" style={{ minHeight: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} style={{ maxWidth: '100%', maxHeight: 400, objectFit: 'contain' }} />
            ) : (
              <div style={{ color: '#748096' }}>Без зображення</div>
            )}
          </div>
          <div>
            <h1 style={{ marginTop: 0 }}>{product.name || 'Без назви'}</h1>
            <div style={{ color: 'var(--muted)', marginTop: 6 }}>{product.category || '—'}</div>
            <div style={{ marginTop: 12, fontSize: 20 }}>
              {product.price != null ? `${product.price} ₴` : 'Ціна за запитом'}
            </div>

            <h3 style={{ marginTop: 24 }}>Характеристики</h3>
            {product.specs == null || (typeof product.specs === 'object' && Object.keys(product.specs).length === 0) ? (
              <div style={{ color: '#999' }}>Немає даних</div>
            ) : Array.isArray(product.specs) ? (
              <ul>
                {product.specs.map((s, i) => (
                  <li key={i}>{String(s)}</li>
                ))}
              </ul>
            ) : typeof product.specs === 'object' ? (
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <tbody>
                  {Object.entries(product.specs).map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ borderBottom: '1px solid var(--border)', padding: '6px 4px', color: 'var(--muted)' }}>{k}</td>
                      <td style={{ borderBottom: '1px solid var(--border)', padding: '6px 4px' }}>{String(v)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div>{String(product.specs)}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

