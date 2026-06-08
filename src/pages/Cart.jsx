import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Empty } from '../components/ui/index';
import { useAuth } from '../context/AuthContext';

const fmt = (v) => v != null
  ? `$${parseFloat(v).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
  : '—';

export default function Cart() {
  const navigate = useNavigate();
  const { cliente } = useAuth();
  const [items, setItems] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const update = () => setRefreshKey(k => k + 1);
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, []);

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem('shop_cart') || '[]')); }
    catch { setItems([]); }
  }, [refreshKey]);

  const total = useMemo(() =>
    items.reduce((s, i) => s + (i.precio || 0) * (i.cantidad || 0), 0),
    [items]
  );

  const actualizarCantidad = (id, delta) => {
    const nuevo = items.map(i => {
      if (i.id !== id) return i;
      const nuevaCant = Math.max(0.5, (i.cantidad || 0) + delta);
      return { ...i, cantidad: nuevaCant };
    }).filter(i => i.cantidad > 0);
    setItems(nuevo);
    localStorage.setItem('shop_cart', JSON.stringify(nuevo));
    window.dispatchEvent(new Event('storage'));
  };

  const eliminarItem = (id) => {
    const nuevo = items.filter(i => i.id !== id);
    setItems(nuevo);
    localStorage.setItem('shop_cart', JSON.stringify(nuevo));
    window.dispatchEvent(new Event('storage'));
  };

  const irACheckout = () => {
    if (!cliente) { navigate('/login?redirect=/checkout'); return; }
    navigate('/checkout');
  };

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 20 }}>
        Carrito de compras
      </h1>

      {items.length === 0 ? (
        <Empty icon="🛒" message="Tu carrito está vacío" sub="Explorá nuestro catálogo y agregá productos.">
          <Link to="/" className="btn btn-primary" style={{ marginTop: 12, textDecoration: 'none' }}>
            Ver productos
          </Link>
        </Empty>
      ) : (
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Lista de items */}
          <div style={{ flex: 2, minWidth: 300 }}>
            {items.map(item => (
              <div key={item.id} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', background: 'var(--white)',
                border: '1px solid var(--cream-dark)',
                borderRadius: 'var(--radius)', marginBottom: 8,
              }}>
                <div style={{ fontSize: 24 }}>🍝</div>
                <div style={{ flex: 1 }}>
                  <Link to={`/producto/${item.id}`} style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-dark)', textDecoration: 'none' }}>
                    {item.nombre}
                  </Link>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{fmt(item.precio)} / {item.unidad_medida}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button className="btn btn-sm btn-secondary" style={{ padding: '4px 8px' }}
                    onClick={() => actualizarCantidad(item.id, -0.5)}>−</button>
                  <span style={{ fontWeight: 600, minWidth: 40, textAlign: 'center', fontSize: 14 }}>
                    {item.cantidad}
                  </span>
                  <button className="btn btn-sm btn-secondary" style={{ padding: '4px 8px' }}
                    onClick={() => actualizarCantidad(item.id, 0.5)}>+</button>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, minWidth: 80, textAlign: 'right', color: 'var(--text-dark)' }}>
                  {fmt((item.precio || 0) * (item.cantidad || 0))}
                </div>
                <button className="btn btn-sm" style={{ background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid var(--red-border)', padding: '4px 8px' }}
                  onClick={() => eliminarItem(item.id)}>✕</button>
              </div>
            ))}
          </div>

          {/* Resumen */}
          <div className="card" style={{ flex: 1, minWidth: 250, position: 'sticky', top: 90 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Resumen</h3>
            <div style={{ fontSize: 13, color: 'var(--text-mid)', marginBottom: 8 }}>
              {items.length} producto{items.length !== 1 ? 's' : ''}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 14, color: 'var(--text-mid)' }}>Total</span>
              <span style={{ fontSize: 24, fontWeight: 500, fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>{fmt(total)}</span>
            </div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }}
              onClick={irACheckout}>
              Iniciar pedido
            </button>
            <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: 10, fontSize: 13, color: 'var(--text-muted)' }}>
              Seguir comprando
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
