import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { shopApi } from '../services/api';
import { getImagenUrl } from '../services/images';
import { Spinner } from '../components/ui/index';

const fmt = (v) => v != null
  ? `$${parseFloat(v).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
  : '—';

export default function ProductDetail() {
  const { id } = useParams();
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [msg, setMsg] = useState(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await shopApi.productos.obtener(id);
        setProducto(res.data);
      } catch (e) { setMsg('Producto no encontrado'); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const agregar = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('shop_cart') || '[]');
      const existente = cart.find(i => i.id === producto.id);
      if (existente) {
        existente.cantidad += cantidad;
      } else {
        cart.push({
          id: producto.id, nombre: producto.nombre,
          precio: parseFloat(producto.precio), cantidad,
          unidad_medida: producto.unidad_medida,
        });
      }
      localStorage.setItem('shop_cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('storage'));
      setMsg({ tipo: 'ok', texto: `${producto.nombre} (${cantidad} ${producto.unidad_medida}) agregado al carrito` });
      setTimeout(() => setMsg(null), 2500);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div style={{ padding: 60, textAlign: 'center' }}><Spinner size={32} /></div>;
  if (!producto) return <div className="container" style={{ padding: 40, textAlign: 'center' }}>{msg || 'Producto no encontrado'}</div>;

  const imgUrl = getImagenUrl(producto);

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      <Link to="/" style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20, display: 'inline-block' }}>
        ← Volver al catálogo
      </Link>

      {msg && (
        <div style={{
          padding: '10px 16px', borderRadius: 'var(--radius)', fontSize: 13,
          background: 'var(--green-bg)', color: 'var(--green)',
          border: '1px solid var(--green-border)', marginBottom: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span>{msg.texto}</span>
        </div>
      )}

      <div style={{
        display: 'flex', gap: 36, alignItems: 'flex-start',
        flexWrap: 'wrap',
      }}>
        {/* Imagen */}
        <div style={{
          width: 380, height: 380, maxWidth: '100%',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
          background: 'var(--cream)',
          border: '1px solid var(--cream-dark)',
          boxShadow: 'var(--shadow)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {imgUrl && !imgError ? (
            <img src={imgUrl} alt={producto.nombre}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={() => setImgError(true)} />
          ) : (
            <span style={{ fontSize: 72 }}>🍝</span>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 280 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
            {producto.nombre}
          </h1>
          {producto.categoria && (
            <span className="badge badge-gray" style={{ marginBottom: 12, display: 'inline-block' }}>
              {producto.categoria}
            </span>
          )}

          <div style={{ fontSize: 14, color: 'var(--text-mid)', marginBottom: 16, lineHeight: 1.6 }}>
            {producto.descripcion || 'Producto artesanal elaborado por Seis Pimientas.'}
          </div>

          <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 20 }}>
            Unidad: {producto.unidad_medida}
            {producto.cantidad_por_unidad && parseFloat(producto.cantidad_por_unidad) !== 1 && ` · x${producto.cantidad_por_unidad}`}
          </div>

          <div style={{
            fontSize: 34, fontWeight: 500,
            fontFamily: 'var(--font-display)',
            color: 'var(--text-dark)',
            letterSpacing: '-0.02em', marginBottom: 24,
          }}>
            {producto.precio ? fmt(producto.precio) : 'Sin precio'}
          </div>

          {producto.precio && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input className="input" type="number" min="0.5" step="0.5"
                  value={cantidad}
                  onChange={e => setCantidad(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                  style={{ width: 80, textAlign: 'center' }} />
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{producto.unidad_medida}</span>
              </div>
              <button className="btn btn-primary btn-lg" onClick={agregar}>
                Agregar al carrito
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
