import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { shopApi } from '../services/api';
import { Spinner } from '../components/ui/index';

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

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [pedido, setPedido] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const datosBancarios = location.state?.datosBancarios;

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await shopApi.pedidos.obtener(id);
        setPedido(res.data.pedido);
        setItems(res.data.items);
      } catch (e) {
        setError('No se pudo cargar el pedido');
      } finally { setLoading(false); }
    })();
  }, [id]);

  if (loading) return <div style={{ padding: 60, textAlign: 'center' }}><Spinner size={32} /></div>;
  if (error || !pedido) return (
    <div className="container" style={{ padding: 40, textAlign: 'center', color: 'var(--red)' }}>
      {error || 'Pedido no encontrado'}
    </div>
  );

  const est = ESTADOS[pedido.estado] || { label: pedido.estado, cls: 'badge-gray' };
  const esTransferencia = pedido.metodo_pago === 'transferencia' && pedido.estado === 'pendiente_pago';

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      <Link to="/pedidos" style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, display: 'inline-block' }}>
        ← Mis pedidos
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700 }}>
          Pedido #{pedido.numero}
        </h1>
        <span className={`badge ${est.cls}`} style={{ fontSize: 13 }}>{est.label}</span>
      </div>

      {/* ── Timeline de estado ── */}
      {pedido.estado !== 'cancelado' && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 0, marginBottom: 24,
          background: 'var(--cream)', borderRadius: 'var(--radius)',
          padding: '16px 20px', overflow: 'hidden',
        }}>
          {[
            { key: 'pendiente_pago', label: 'Pendiente', icon: '📋' },
            { key: 'confirmado',     label: 'Confirmado', icon: '✅' },
            { key: 'en_preparacion', label: 'Preparando', icon: '👨‍🍳' },
            { key: 'enviado',        label: 'Enviado', icon: '🚚' },
            { key: 'entregado',      label: 'Entregado', icon: '📦' },
          ].map((step, idx) => {
            const estados = ['pendiente_pago', 'confirmado', 'en_preparacion', 'enviado', 'entregado'];
            const currentIdx = estados.indexOf(pedido.estado);
            const stepIdx = estados.indexOf(step.key);
            const done = currentIdx >= stepIdx;
            const active = currentIdx === stepIdx;
            const pending = currentIdx < stepIdx;

            return (
              <div key={step.key} style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                alignItems: 'center', position: 'relative', gap: 6,
              }}>
                {/* Conexión entre pasos */}
                {idx < 4 && (
                  <div style={{
                    position: 'absolute', top: 14, left: '55%', right: '-55%',
                    height: 2,
                    background: done ? 'var(--green)' : 'var(--cream-dark)',
                    zIndex: 0,
                  }} />
                )}
                {/* Círculo */}
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, position: 'relative', zIndex: 1,
                  background: done ? 'var(--green)' : active ? 'var(--red)' : 'var(--cream-dark)',
                  color: done || active ? 'white' : 'var(--text-muted)',
                  transition: 'all 0.3s ease',
                }}>
                  {done ? '✓' : stepIdx + 1}
                </div>
                <span style={{
                  fontSize: 10, fontWeight: active ? 600 : 400,
                  color: active ? 'var(--text-dark)' : pending ? 'var(--text-muted)' : 'var(--text-light)',
                  textAlign: 'center', lineHeight: 1.2,
                }}>{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Detalles del pedido */}
        <div style={{ flex: 2, minWidth: 300 }}>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Productos</h3>
            {items.map(item => (
              <div key={item.id} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '10px 0', borderBottom: '1px solid var(--cream-dark)',
                fontSize: 14,
              }}>
                <div>
                  <span style={{ fontWeight: 500 }}>{item.producto}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>x{item.cantidad} {item.unidad_medida}</span>
                </div>
                <span style={{ fontWeight: 600 }}>{fmt(item.subtotal)}</span>
              </div>
            ))}
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '12px 0', fontSize: 18, fontWeight: 700, color: 'var(--green)',
            }}>
              <span>Total</span>
              <span>{fmt(pedido.total)}</span>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Dirección de envío</h3>
            <div style={{ fontSize: 14, color: 'var(--text-mid)', lineHeight: 1.6 }}>
              {pedido.direccion_envio && <div>{pedido.direccion_envio}</div>}
              {pedido.ciudad_envio && <div>{pedido.ciudad_envio}{pedido.provincia_envio ? `, ${pedido.provincia_envio}` : ''}</div>}
              {!pedido.direccion_envio && !pedido.ciudad_envio && <span style={{ color: 'var(--text-muted)' }}>Sin especificar</span>}
            </div>
          </div>
        </div>

        {/* Panel lateral */}
        <div style={{ flex: 1, minWidth: 250 }}>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Pago</h3>
            <div style={{ fontSize: 13, color: 'var(--text-mid)', marginBottom: 8 }}>
              Método: <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>
                {pedido.metodo_pago === 'mercadopago' ? 'Mercado Pago' : 'Transferencia bancaria'}
              </span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-mid)' }}>
              Fecha: {new Date(pedido.created_at).toLocaleString('es-AR')}
            </div>
          </div>

          {/* Datos bancarios para transferencia */}
          {esTransferencia && datosBancarios && (
            <div className="card" style={{ borderColor: 'var(--amber-border)', background: 'var(--amber-bg)' }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14, color: 'var(--amber)' }}>
                🏦 Datos para la transferencia
              </h3>
              <div style={{ fontSize: 13, lineHeight: 1.8 }}>
                <div><strong>Banco:</strong> {datosBancarios.banco}</div>
                <div><strong>Titular:</strong> {datosBancarios.titular}</div>
                <div><strong>CBU:</strong> <span style={{ userSelect: 'all', fontWeight: 600 }}>{datosBancarios.cbu}</span></div>
                <div><strong>Alias:</strong> <span style={{ userSelect: 'all', fontWeight: 600 }}>{datosBancarios.alias}</span></div>
                <div><strong>CUIL:</strong> {datosBancarios.cuil}</div>
              </div>
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                Una vez realizada la transferencia, envianos el comprobante para confirmar el pedido.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
