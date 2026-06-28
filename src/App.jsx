import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import TestingQR from './pages/TestingQR';

function AppLayout({ children }) {
  const { cliente } = useAuth();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <div className="container">
          {children}
        </div>
      </main>
      {/* WhatsApp floating */}
      <a href="https://wa.me/5492615550123" target="_blank" rel="noopener noreferrer"
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 99,
          width: 44, height: 44, borderRadius: '50%',
          background: '#25D366', color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, textDecoration: 'none',
          boxShadow: '0 4px 16px rgba(37,211,102,0.3)',
          transition: 'transform 0.2s ease',
          opacity: 0.85,
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.opacity = '1'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.opacity = '0.85'; }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      </a>
      <footer style={{
        background: '#1A0F0A', color: 'rgba(255,255,255,0.35)',
        padding: '40px 0 24px', marginTop: 60, fontSize: 13,
        borderTop: '1px solid rgba(255,255,255,0.03)',
      }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 32, marginBottom: 28 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginBottom: 8, letterSpacing: '-0.01em' }}>
                Seis Pimientas
              </div>
              <p style={{ lineHeight: 1.7, fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>
                Pastas artesanales mendocinas desde 1998. Elaboradas con receta tradicional, sin conservantes.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 500, color: 'rgba(255,255,255,0.4)', marginBottom: 10, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Links</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <a href="/" style={{ color: 'rgba(255,255,255,0.3)', textDecoration: 'none', fontSize: 12 }}>Productos</a>
                <a href="/carrito" style={{ color: 'rgba(255,255,255,0.3)', textDecoration: 'none', fontSize: 12 }}>Carrito</a>
                {!cliente && <a href="/registro" style={{ color: 'rgba(255,255,255,0.3)', textDecoration: 'none', fontSize: 12 }}>Registrarse</a>}
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 500, color: 'rgba(255,255,255,0.4)', marginBottom: 10, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Contacto</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12, lineHeight: 1.7, color: 'rgba(255,255,255,0.3)' }}>
                <span>Casa Central, Mendoza</span>
                <span>+54 9 261 555-0123</span>
                <span>info@seispimientas.com</span>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 16, textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.2)' }}>
            © {new Date().getFullYear()} Seis Pimientas
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Páginas con layout completo */}
      <Route path="/" element={<AppLayout><Home /></AppLayout>} />
      <Route path="/producto/:id" element={<AppLayout><ProductDetail /></AppLayout>} />
      <Route path="/carrito" element={<AppLayout><Cart /></AppLayout>} />
      <Route path="/checkout" element={<AppLayout><Checkout /></AppLayout>} />
      <Route path="/login" element={<AppLayout><Login /></AppLayout>} />
      <Route path="/olvide-password" element={<AppLayout><ForgotPassword /></AppLayout>} />
      <Route path="/registro" element={<AppLayout><Register /></AppLayout>} />
      <Route path="/perfil" element={<AppLayout><ProtectedRoute><Profile /></ProtectedRoute></AppLayout>} />
      <Route path="/pedidos" element={<AppLayout><ProtectedRoute><Orders /></ProtectedRoute></AppLayout>} />
      <Route path="/pedidos/:id" element={<AppLayout><ProtectedRoute><OrderDetail /></ProtectedRoute></AppLayout>} />
      <Route path="/testing/qr" element={<AppLayout><TestingQR /></AppLayout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
