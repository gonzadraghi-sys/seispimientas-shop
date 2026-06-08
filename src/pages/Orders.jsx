import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { shopApi } from '../services/api';
import { Spinner, Empty } from '../components/ui/index';

const fmt = (v) => v != null
  ? `$${parseFloat(v).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
  : '—';

const ESTADOS = {
  pendiente_pago: { label: 'Pendiente de pago', cls: 'badge-amber' },
  confirmado:     { label: 'Confirmado', cls: 'badge-green' },
  en_preparacion: { label: 'En preparación', cls: 'badge-blue' },
  enviado:        { label: 'Enviado', cls: 'badge-purple' },
  entregado:      { label: 'Entregado', cls: 'badge-green' },
  cancelado:      { label: 'Cancelado', cls: 'badge-gray' },
};

export default function Orders() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await shopApi.pedidos.listar();
        setPedidos(res.data.pedidos);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 20 }}>
        Mis pedidos
      </h1>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center' }}><Spinner size={32} /></div>
      ) : pedidos.length === 0 ? (
        <Empty icon="📦" message="No tenés pedidos aún" sub="Tus pedidos aparecerán acá después de tu primera compra.">
          <Link to="/" className="btn btn-primary" style={{ marginTop: 12, textDecoration: 'none' }}>Ir a la tienda</Link>
        </Empty>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pedidos.map(p => {
            const est = ESTADOS[p.estado] || { label: p.estado, cls: 'badge-gray' };
            return (
              <Link key={p.id} to={`/pedidos/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="card" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 18px', cursor: 'pointer',
                  transition: 'border-color 0.12s',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--red)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = ''}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Pedido #{p.numero}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {new Date(p.created_at).toLocaleString('es-AR')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--green)' }}>{fmt(p.total)}</div>
                    <span className={`badge ${est.cls}`} style={{ marginTop: 4 }}>{est.label}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
