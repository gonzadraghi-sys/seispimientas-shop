import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getImagenUrl } from '../services/images';

export default function ProductCard({ producto, onAgregar }) {
  const [imgOk, setImgOk] = useState(true);
  const imgUrl = getImagenUrl(producto);
  const stock = parseFloat(producto.stock_disponible || 0);
  const sinStock = stock <= 0;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      transition: 'transform 0.25s ease',
      animation: 'fadeUp 0.4s ease both',
    }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
      onMouseLeave={e => e.currentTarget.style.transform = ''}>
      <Link to={`/producto/${producto.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        {/* ── Imagen ── */}
        <div style={{
          width: '100%', paddingBottom: '100%', position: 'relative',
          borderRadius: 12, overflow: 'hidden',
          background: '#F2EBE0', marginBottom: 10,
        }}>
          {imgUrl && imgOk ? (
            <img src={imgUrl} alt={producto.nombre}
              style={{
                position: 'absolute', inset: 0,
                width: '100%', height: '100%', objectFit: 'cover',
                transition: 'transform 0.4s ease',
              }}
              onError={() => setImgOk(false)}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
          ) : (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 400,
              color: '#ccc', letterSpacing: '0.1em',
            }}>
              S P
            </div>
          )}
        </div>

        {/* ── Info ── */}
        <div style={{ padding: '0 2px' }}>
          <h3 style={{
            fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-display)',
            lineHeight: 1.3, marginBottom: 2, color: 'var(--text-dark)',
          }}>{producto.nombre}</h3>
          <div style={{ fontSize: 11, color: 'var(--text-light)', marginBottom: 2 }}>
            {producto.unidad_medida}
            {producto.cantidad_por_unidad && parseFloat(producto.cantidad_por_unidad) !== 1 && ` · x${producto.cantidad_por_unidad}`}
          </div>
          {sinStock ? (
            <span style={{
              fontSize: 10, color: 'var(--red)', fontWeight: 500,
              display: 'inline-flex', alignItems: 'center', gap: 3,
            }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--red)', display: 'inline-block' }} />
              Sin stock
            </span>
          ) : stock <= 10 ? (
            <span style={{
              fontSize: 10, color: 'var(--amber)', fontWeight: 500,
              display: 'inline-flex', alignItems: 'center', gap: 3,
            }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--amber)', display: 'inline-block' }} />
              Stock bajo
            </span>
          ) : null}
        </div>
      </Link>

      {/* ── Precio + botón ── */}
      <div style={{
        padding: '0 2px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginTop: 'auto',
      }}>
        {producto.tiene_precio && producto.precio ? (
          <span style={{
            fontSize: 18, fontWeight: 600,
            fontFamily: 'var(--font-display)',
            color: 'var(--text-dark)',
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}>
            ${' '}
            {parseFloat(producto.precio).toLocaleString('es-AR', { minimumFractionDigits: 0 })}
          </span>
        ) : (
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
        )}
        {producto.tiene_precio && !sinStock && (
          <button onClick={(e) => { e.preventDefault(); onAgregar(producto); }}
            style={{
              background: 'none', color: 'var(--text-mid)',
              border: '1px solid var(--cream-dark)',
              borderRadius: 999, padding: '4px 14px', cursor: 'pointer',
              fontSize: 11, fontWeight: 500,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--red)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'var(--red)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-mid)'; e.currentTarget.style.borderColor = 'var(--cream-dark)'; }}>
            + Agregar
          </button>
        )}
      </div>
    </div>
  );
}
