import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CartIcon from './CartIcon';

export default function Navbar() {
  const { cliente, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav style={{
      background: scrolled ? 'rgba(44,24,16,0.98)' : 'rgba(44,24,16,0.95)',
      backdropFilter: 'blur(12px)',
      position: 'sticky', top: 0, zIndex: 100,
      transition: 'background 0.3s ease',
      borderBottom: '1px solid rgba(255,255,255,0.04)',
    }}>
      <div className="container" style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: 64,
      }}>
        {/* ── Logotipo ── */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Marca: inicial SP estilizada */}
          <div style={{
            width: 34, height: 34,
            border: '1.5px solid rgba(255,255,255,0.25)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.04)',
          }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600,
              color: 'rgba(255,255,255,0.7)', letterSpacing: '0.05em',
            }}>
              S
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600,
              color: 'rgba(255,255,255,0.9)', letterSpacing: '-0.01em',
            }}>
              Seis Pimientas
            </span>
            <span style={{
              fontSize: 9, color: 'rgba(255,255,255,0.25)',
              letterSpacing: '0.15em', textTransform: 'uppercase',
            }}>
              Pastas artesanales
            </span>
          </div>
        </Link>

        {/* ── Navegación ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Link to="/" className="btn btn-sm" style={{
            background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)',
            borderRadius: 999, textDecoration: 'none', fontSize: 12, padding: '0 14px',
            letterSpacing: '0.02em',
          }}>
            Tienda
          </Link>

          <Link to="/carrito" style={{ textDecoration: 'none', padding: '6px', display: 'flex' }}>
            <CartIcon />
          </Link>

          {cliente ? (
            <>
              <Link to="/pedidos" className="btn btn-sm" style={{
                background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.55)',
                borderRadius: 999, textDecoration: 'none', fontSize: 11,
              }}>
                Pedidos
              </Link>
              <Link to="/perfil" className="btn btn-sm" style={{
                background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.85)',
                borderRadius: 999, textDecoration: 'none', fontSize: 12, display:'flex', alignItems:'center', gap:6,
              }}>
                {cliente.nombre?.split(' ')[0]}
                {cliente.tipo === 'mayorista' && (
                  <span style={{
                    fontSize: 8, padding: '1px 6px', borderRadius: 999,
                    background: 'rgba(255,215,0,0.2)', color: '#FFD700',
                    border: '1px solid rgba(255,215,0,0.3)',
                    fontWeight: 600, letterSpacing: '0.05em',
                  }}>
                    MAY
                  </span>
                )}
              </Link>
              <button onClick={() => { logout(); navigate('/'); }}
                className="btn btn-sm"
                style={{
                  background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.35)',
                  borderRadius: 999, fontSize: 11, border: 'none', cursor: 'pointer',
                  padding: '0 10px', height: 30, lineHeight: '30px',
                }}>
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm" style={{
                background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)',
                borderRadius: 999, textDecoration: 'none', fontSize: 12,
              }}>
                Acceder
              </Link>
              <Link to="/login" className="btn btn-sm" style={{
                background: 'rgba(255,215,0,0.08)', color: '#FFD700',
                borderRadius: 999, textDecoration: 'none', fontSize: 10,
                border: '1px solid rgba(255,215,0,0.15)',
                letterSpacing: '0.05em',
              }}>
                Mayoristas
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
