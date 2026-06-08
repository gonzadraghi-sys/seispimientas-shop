import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { shopApi } from '../services/api';
import { Spinner } from '../components/ui/index';

export default function Profile() {
  const { cliente, setCliente } = useAuth();
  const [form, setForm] = useState({
    nombre: cliente?.nombre || '',
    telefono: cliente?.telefono || '',
    direccion: cliente?.direccion || '',
    ciudad: cliente?.ciudad || '',
    provincia: cliente?.provincia || '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try {
      const res = await shopApi.clientes.actualizar(form);
      setCliente(res.data);
      setMsg({ tipo: 'ok', texto: 'Perfil actualizado' });
    } catch (err) {
      setMsg({ tipo: 'error', texto: err.response?.data?.error || 'Error al actualizar' });
    } finally { setSaving(false); }
  };

  if (!cliente) return null;

  return (
    <div className="container" style={{ maxWidth: 500, padding: '24px 0' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
        Mi perfil
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
        {cliente.email}
      </p>

      {msg && (
        <div style={{
          padding: '10px 16px', borderRadius: 'var(--radius)', fontSize: 13,
          background: msg.tipo === 'ok' ? 'var(--green-bg)' : 'var(--red-bg)',
          color: msg.tipo === 'ok' ? 'var(--green)' : 'var(--red)',
          border: `1px solid ${msg.tipo === 'ok' ? 'var(--green-border)' : 'var(--red-border)'}`,
          marginBottom: 16,
        }}>{msg.texto}</div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="field" style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Nombre</label>
            <input className="input" value={form.nombre}
              onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} />
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Teléfono</label>
            <input className="input" value={form.telefono}
              onChange={e => setForm(f => ({ ...f, telefono: e.target.value }))} />
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Dirección</label>
            <input className="input" value={form.direccion}
              onChange={e => setForm(f => ({ ...f, direccion: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
            <div className="field" style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Ciudad</label>
              <input className="input" value={form.ciudad}
                onChange={e => setForm(f => ({ ...f, ciudad: e.target.value }))} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Provincia</label>
              <input className="input" value={form.provincia}
                onChange={e => setForm(f => ({ ...f, provincia: e.target.value }))} />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? <Spinner size={16} /> : 'Guardar cambios'}
          </button>
        </form>
      </div>
    </div>
  );
}
