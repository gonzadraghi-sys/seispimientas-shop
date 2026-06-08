import { useState } from 'react';
import { Link } from 'react-router-dom';
import { shopApi } from '../services/api';
import { Spinner } from '../components/ui/index';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState('solicitar'); // solicitar | token | listo

  const solicitar = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true); setMsg(null);
    try {
      const res = await shopApi.auth.olvidePassword({ email });
      setMsg({ tipo: 'ok', texto: res.data.message });
      if (res.data.reset_token) {
        setToken(res.data.reset_token);
        setStep('token');
      }
    } catch (err) {
      setMsg({ tipo: 'error', texto: err.response?.data?.error || 'Error' });
    } finally { setLoading(false); }
  };

  const restablecer = async (e) => {
    e.preventDefault();
    if (!token || !password || password.length < 6) {
      setMsg({ tipo: 'error', texto: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }
    setLoading(true); setMsg(null);
    try {
      await shopApi.auth.restablecerPassword({ token, password });
      setStep('listo');
    } catch (err) {
      setMsg({ tipo: 'error', texto: err.response?.data?.error || 'Error' });
    } finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ maxWidth: 400, padding: '60px 20px' }}>
      <div className="card" style={{ padding: 28 }}>
        {step === 'listo' ? (
          <>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
              Contraseña actualizada
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              Ya podés iniciar sesión con tu nueva contraseña.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Iniciar sesión
            </Link>
          </>
        ) : step === 'token' ? (
          <>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, marginBottom: 4 }}>
              Nueva contraseña
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              Elegí tu nueva contraseña
            </p>
            {msg && (
              <div style={{ padding: '8px 12px', borderRadius: 'var(--radius)', fontSize: 13, background: msg.tipo === 'ok' ? 'var(--green-bg)' : 'var(--red-bg)', color: msg.tipo === 'ok' ? 'var(--green)' : 'var(--red)', border: `1px solid ${msg.tipo === 'ok' ? 'var(--green-border)' : 'var(--red-border)'}`, marginBottom: 12 }}>{msg.texto}</div>
            )}
            <form onSubmit={restablecer}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Nueva contraseña</label>
                <input className="input" type="password" placeholder="Mínimo 6 caracteres" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} type="submit" disabled={loading}>
                {loading ? <Spinner size={16} /> : 'Cambiar contraseña'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, marginBottom: 4 }}>
              Olvidé mi contraseña
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              Ingresá tu email y te enviaremos instrucciones.
            </p>
            {msg && (
              <div style={{ padding: '8px 12px', borderRadius: 'var(--radius)', fontSize: 13, background: msg.tipo === 'ok' ? 'var(--green-bg)' : 'var(--red-bg)', color: msg.tipo === 'ok' ? 'var(--green)' : 'var(--red)', border: `1px solid ${msg.tipo === 'ok' ? 'var(--green-border)' : 'var(--red-border)'}`, marginBottom: 12 }}>{msg.texto}</div>
            )}
            <form onSubmit={solicitar}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, marginBottom: 4, color: 'var(--text-mid)' }}>Email</label>
                <input className="input" type="email" placeholder="tu@email.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} type="submit" disabled={loading}>
                {loading ? <Spinner size={16} /> : 'Enviar instrucciones'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
              <Link to="/login" style={{ color: 'var(--red)' }}>Volver a iniciar sesión</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
