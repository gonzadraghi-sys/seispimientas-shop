import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui/index';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Completá todos los campos'); return; }
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
      navigate(searchParams.get('redirect') || '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ maxWidth: 400, padding: '60px 20px' }}>
      <div className="card">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, marginBottom: 4 }}>
          Iniciar sesión
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
          Ingresá con tu email y contraseña
        </p>

        {error && (
          <div style={{
            padding: '8px 12px', borderRadius: 'var(--radius)', fontSize: 13,
            background: 'var(--red-bg)', color: 'var(--red)',
            border: '1px solid var(--red-border)', marginBottom: 12,
          }}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field" style={{ marginBottom: 14 }}>
            <label className="field-label" style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Email</label>
            <input className="input" type="email" placeholder="tu@email.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="field" style={{ marginBottom: 20, position: 'relative' }}>
            <label className="field-label" style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Contraseña</label>
            <input className="input" type={showPass ? 'text' : 'password'} placeholder="••••••"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              style={{ paddingRight: 40 }} />
            <button type="button" onClick={() => setShowPass(!showPass)}
              style={{
                position: 'absolute', right: 12, bottom: 10, top: 'auto',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', fontSize: 14, padding: 0, lineHeight: 1,
              }}>
              {showPass ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} type="submit" disabled={loading}>
            {loading ? <Spinner size={16} /> : 'Ingresar'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
          <Link to="/olvide-password" style={{ color: 'var(--text-light)' }}>Olvidé mi contraseña</Link>
        </div>
        <div style={{ textAlign: 'center', marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
          ¿No tenés cuenta? <Link to="/registro" style={{ color: 'var(--red)', fontWeight: 500 }}>Registrate</Link>
        </div>
      </div>
    </div>
  );
}
