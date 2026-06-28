import { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { shopApi } from '../services/api';
import { Spinner, Empty } from '../components/ui/index';

const fmt = (v) => v != null
  ? `$${parseFloat(v).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
  : '—';

export default function Checkout() {
  const navigate = useNavigate();
  const { cliente } = useAuth();
  const [items, setItems] = useState([]);
  const [metodoPago, setMetodoPago] = useState('mercadopago');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [provincia, setProvincia] = useState('');
  const [codigoPostal, setCodigoPostal] = useState('');
  const [notas, setNotas] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [datosBancarios, setDatosBancarios] = useState(null);

  const esInvitado = !cliente;

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem('shop_cart') || '[]')); }
    catch { setItems([]); }
    shopApi.datosBancarios.obtener().then(r => setDatosBancarios(r.data)).catch(() => {});
  }, []);

  // Prellenar dirección del cliente logueado
  useEffect(() => {
    if (cliente) {
      setNombre(cliente.nombre || '');
      setEmail(cliente.email || '');
      if (cliente.direccion) setDireccion(cliente.direccion);
      if (cliente.ciudad) setCiudad(cliente.ciudad);
      if (cliente.provincia) setProvincia(cliente.provincia);
    }
  }, [cliente]);

  const total = useMemo(() =>
    items.reduce((s, i) => s + (i.precio || 0) * (i.cantidad || 0), 0),
    [items]
  );

  const handleSubmit = async () => {
    if (items.length === 0) return;
    if (!direccion.trim()) { setError('La dirección de envío es requerida'); return; }
    if (esInvitado) {
      if (!nombre.trim()) { setError('El nombre es requerido'); return; }
      if (!email.trim()) { setError('El email es requerido'); return; }
    }
    setSaving(true); setError('');

    try {
      let res;

      if (esInvitado) {
        // Guest checkout
        res = await shopApi.pedidos.crearGuest({
          items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
          metodo_pago: metodoPago,
          nombre: nombre.trim(),
          email: email.trim(),
          direccion_envio: direccion,
          ciudad_envio: ciudad,
          provincia_envio: provincia,
          codigo_postal_envio: codigoPostal,
          notas,
        });
      } else {
        // Usuario logueado
        res = await shopApi.pedidos.crear({
          items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
          metodo_pago: metodoPago,
          direccion_envio: direccion,
          ciudad_envio: ciudad,
          provincia_envio: provincia,
          codigo_postal_envio: codigoPostal,
          notas,
        });
      }

      const pedido = res.data.pedido;
      localStorage.removeItem('shop_cart');
      window.dispatchEvent(new Event('storage'));

      if (metodoPago === 'mercadopago' && res.data.init_point) {
        window.location.href = res.data.init_point;
      } else {
        navigate(`/pedidos/${pedido.id}`, { state: { datosBancarios: res.data.datos_bancarios || datosBancarios, esInvitado } });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar el pedido');
    } finally { setSaving(false); }
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <Empty icon="🛒" message="No hay productos en el carrito"
          sub="Agregá productos antes de hacer el checkout.">
          <Link to="/" className="btn btn-primary" style={{ marginTop: 12, textDecoration: 'none' }}>Ver productos</Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '24px 0' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 20 }}>
        Checkout
      </h1>

      {esInvitado && (
        <div style={{
          padding: '10px 16px', borderRadius: 'var(--radius)', fontSize: 13, marginBottom: 16,
          background: 'var(--blue-bg)', color: 'var(--blue)',
          border: '1px solid var(--blue-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
        }}>
          <span>⚡ Comprando como invitado — no necesitás registro</span>
          <Link to="/login?redirect=/checkout" style={{ color: 'var(--blue)', fontWeight: 600, fontSize: 12 }}>
            ¿Ya tenés cuenta? Iniciá sesión
          </Link>
        </div>
      )}

      {error && (
        <div style={{
          padding: '10px 16px', borderRadius: 'var(--radius)', fontSize: 13,
          background: 'var(--red-bg)', color: 'var(--red)',
          border: '1px solid var(--red-border)', marginBottom: 16,
        }}>{error}</div>
      )}

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Formulario */}
        <div style={{ flex: 2, minWidth: 300 }}>
          {/* Datos personales (guest) */}
          {esInvitado && (
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Tus datos</h3>
              <div className="field" style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Nombre *</label>
                <input className="input" placeholder="Tu nombre"
                  value={nombre} onChange={e => setNombre(e.target.value)} />
              </div>
              <div className="field" style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Email *</label>
                <input className="input" type="email" placeholder="tu@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>
            </div>
          )}

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Dirección de envío</h3>
            <div className="field" style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Dirección *</label>
              <input className="input" placeholder="Calle y número"
                value={direccion} onChange={e => setDireccion(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div className="field" style={{ flex: 1, marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Ciudad</label>
                <input className="input" placeholder="Ciudad"
                  value={ciudad} onChange={e => setCiudad(e.target.value)} />
              </div>
              <div className="field" style={{ flex: 1, marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Provincia</label>
                <input className="input" placeholder="Provincia"
                  value={provincia} onChange={e => setProvincia(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Método de pago</h3>
            <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
              <label style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
                border: `2px solid ${metodoPago === 'mercadopago' ? 'var(--blue)' : 'var(--cream-dark)'}`,
                borderRadius: 'var(--radius)', cursor: 'pointer',
                background: metodoPago === 'mercadopago' ? 'var(--blue-bg)' : 'white',
              }}>
                <input type="radio" name="pago" value="mercadopago"
                  checked={metodoPago === 'mercadopago'}
                  onChange={() => setMetodoPago('mercadopago')} />
                <span style={{ fontSize: 20 }}>💳</span>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Mercado Pago</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block' }}>Tarjeta de crédito, débito o efectivo</span>
                </div>
              </label>
              <label style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
                border: `2px solid ${metodoPago === 'transferencia' ? 'var(--amber)' : 'var(--cream-dark)'}`,
                borderRadius: 'var(--radius)', cursor: 'pointer',
                background: metodoPago === 'transferencia' ? 'var(--amber-bg)' : 'white',
              }}>
                <input type="radio" name="pago" value="transferencia"
                  checked={metodoPago === 'transferencia'}
                  onChange={() => setMetodoPago('transferencia')} />
                <span style={{ fontSize: 20 }}>🏦</span>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Transferencia bancaria</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block' }}>Te enviaremos los datos para transferir</span>
                </div>
              </label>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Notas (opcional)</h3>
            <input className="input" placeholder="Ej: Prefiero que me llamen antes de enviar"
              value={notas} onChange={e => setNotas(e.target.value)} />
          </div>
        </div>

        {/* Resumen */}
        <div className="card" style={{ flex: 1, minWidth: 250, position: 'sticky', top: 90 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>Resumen del pedido</h3>
          {items.map(item => (
            <div key={item.id} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '8px 0', fontSize: 13, borderBottom: '1px solid var(--cream-dark)',
            }}>
              <span>{item.nombre} <span style={{ color: 'var(--text-muted)' }}>x{item.cantidad}</span></span>
              <span style={{ fontWeight: 600 }}>{fmt((item.precio || 0) * (item.cantidad || 0))}</span>
            </div>
          ))}
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '12px 0', fontSize: 18, fontWeight: 500,
            fontFamily: 'var(--font-display)', color: 'var(--text-dark)',
          }}>
            <span>Total</span>
            <span>{fmt(total)}</span>
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }}
            onClick={handleSubmit} disabled={saving}>
            {saving ? <Spinner size={16} /> : `Confirmar pedido (${fmt(total)})`}
          </button>
        </div>
      </div>
    </div>
  );
}
