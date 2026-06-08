import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Spinner } from '../components/ui/index';
import { shopApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

function agregarAlCarrito(producto) {
  try {
    const cart = JSON.parse(localStorage.getItem('shop_cart') || '[]');
    const existente = cart.find(i => i.id === producto.id);
    if (existente) existente.cantidad += 1;
    else cart.push({ id: producto.id, nombre: producto.nombre, precio: parseFloat(producto.precio), cantidad: 1, unidad_medida: producto.unidad_medida });
    localStorage.setItem('shop_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('storage'));
  } catch (e) { console.error(e); }
}

const CAT_ORDEN = ['ravioles', 'sorrentinos', 'noquis', 'pastas largas', 'salsas', 'lasagna', 'lasagnas', 'quesos'];

export default function Home() {
  const { cliente } = useAuth();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('');
  const [msg, setMsg] = useState(null);
  const [listaInfo, setListaInfo] = useState(null); // { lista_id, tipo }

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // Si el cliente es mayorista, obtener su lista de precios
        let params = {};
        if (cliente?.tipo === 'mayorista') {
          const listaRes = await shopApi.listas.obtenerPorTipo('mayorista');
          setListaInfo(listaRes.data);
          params.lista_id = listaRes.data.lista_id;
        } else {
          setListaInfo(null);
        }
        const res = await shopApi.productos.listar(params);
        setProductos(res.data.productos);
      } catch (_) { setMsg('Error al cargar productos'); }
      finally { setLoading(false); }
    })();
  }, [cliente?.tipo]);

  const porCategoria = useMemo(() => {
    const m = {};
    for (const p of productos) { const c = p.categoria || 'Otros'; if (!m[c]) m[c] = []; m[c].push(p); }
    return m;
  }, [productos]);

  const categorias = useMemo(() => {
    const cats = Object.keys(porCategoria);
    return cats.sort((a, b) => {
      const ai = CAT_ORDEN.indexOf(a.toLowerCase());
      const bi = CAT_ORDEN.indexOf(b.toLowerCase());
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
  }, [porCategoria]);

  const filtrados = useMemo(() => {
    let r = productos;
    if (buscar) { const q = buscar.toLowerCase(); r = r.filter(p => p.nombre.toLowerCase().includes(q)); }
    if (categoriaActiva) r = r.filter(p => (p.categoria || 'Otros') === categoriaActiva);
    return r;
  }, [productos, buscar, categoriaActiva]);

  const hayFiltro = buscar || categoriaActiva;

  const destacados = useMemo(() => {
    const cp = productos.filter(p => p.tiene_precio);
    // Tomar 1 de cada categoría para variedad
    const porCat = {};
    for (const p of cp) {
      const c = p.categoria || 'Otros';
      if (!porCat[c]) porCat[c] = [];
      if (porCat[c].length < 2) porCat[c].push(p);
    }
    return Object.values(porCat).flat().sort(() => Math.random() - 0.5).slice(0, 6);
  }, [productos]);

  const addMsg = (texto) => { setMsg({ texto, key: Date.now() }); setTimeout(() => setMsg(null), 2200); };

  return (
    <div>
      {/* ══════ HERO ── Dramático, tipográfico, con textura ── */}
      <section style={{
        minHeight: '70vh', display: 'flex', alignItems: 'center',
        position: 'relative', overflow: 'hidden',
        marginTop: -24, background: '#0D0A08',
      }}>
        {/* Imagen de fondo con desenfoque */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/uploads/shop/pexels-rigatoni.jpg)',
          backgroundSize: 'cover', backgroundPosition: 'center 40%',
          filter: 'blur(6px) saturate(0.7)',
          transform: 'scale(1.1)',
          opacity: 0.3,
        }} />
        {/* Gradiente superpuesto */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(160deg, rgba(10,8,6,0.97) 0%, rgba(44,24,16,0.92) 40%, rgba(122,20,16,0.3) 100%)',
        }} />
        {/* Contenido */}
        <div className="container" style={{ position: 'relative', zIndex: 1, width: '100%', paddingTop: 40, paddingBottom: 40 }}>
          <div style={{ maxWidth: 640 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24,
            }}>
              <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.15)' }} />
              <span style={{
                fontSize: 11, color: 'rgba(255,255,255,0.35)',
                letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500,
              }}>
                Casa de pastas · Mendoza
              </span>
            </div>

            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(32px, 5vw, 52px)',
              fontWeight: 400, color: 'white',
              lineHeight: 1.08, marginBottom: 12,
              letterSpacing: '-0.02em',
            }}>
              Seis
              <br />
              <span style={{ fontWeight: 600 }}>Pimientas</span>
            </h1>

            <div style={{
              width: 32, height: 1.5,
              background: 'rgba(255,255,255,0.2)',
              marginBottom: 16,
            }} />

            <p style={{
              color: 'rgba(255,255,255,0.45)', fontSize: 14, lineHeight: 1.7,
              maxWidth: 400, marginBottom: 28, fontWeight: 300,
              letterSpacing: '0.01em',
            }}>
              Pastas artesanales elaboradas en Casa Central, Mendoza.
              Hechas a mano, sin conservantes, con la receta de siempre.
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href="#productos" className="btn btn-lg" style={{
                background: 'white', color: '#2C1810', fontWeight: 600,
                borderRadius: 999, padding: '0 32px', height: 48,
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}>
                Ver productos
              </a>
              {!cliente && (
                <Link to="/registro" className="btn btn-lg" style={{
                  background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.8)',
                  border: '1px solid rgba(255,255,255,0.12)', borderRadius: 999,
                  padding: '0 24px', textDecoration: 'none',
                  backdropFilter: 'blur(8px)',
                }}>
                  Crear cuenta
                </Link>
              )}
            </div>
          </div>
        </div>
        {/* Decoración esquina inferior derecha */}
        <div style={{
          position: 'absolute', bottom: -80, right: -80,
          width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(192,57,43,0.15) 0%, transparent 70%)',
        }} />
      </section>

      {/* Toast */}
      {msg && (
        <div key={msg.key} style={{
          position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', zIndex: 999,
          background: '#2E7D32', color: 'white', padding: '12px 28px',
          borderRadius: 999, boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
          fontSize: 14, fontWeight: 500,
          animation: 'fadeUp 0.3s ease',
        }}>
          ✓ {msg.texto}
        </div>
      )}

      <div className="container">
        {/* ══════ FILTROS ── Integrados, minimalistas ── */}
        <section style={{ margin: '32px 0 28px' }}>
          <div style={{
            display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
          }}>
            {listaInfo && (
              <span style={{
                fontSize: 10, padding: '3px 10px', borderRadius: 999,
                background: 'rgba(255,215,0,0.12)', color: '#B8860B',
                border: '1px solid rgba(255,215,0,0.25)',
                letterSpacing: '0.08em', fontWeight: 600, textTransform: 'uppercase',
              }}>
                Precios Mayorista
              </span>
            )}
            <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 13, opacity: 0.3, pointerEvents: 'none' }}>🔍</span>
              <input className="input" placeholder="Buscá por nombre…"
                value={buscar} onChange={e => setBuscar(e.target.value)}
                style={{ height: 44, paddingLeft: 38, borderRadius: 999 }} />
            </div>
            <select className="input"
              value={categoriaActiva} onChange={e => setCategoriaActiva(e.target.value)}
              style={{ height: 44, width: 'auto', minWidth: 170, borderRadius: 999 }}>
              <option value="">Todas las categorías</option>
              {categorias.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {hayFiltro && (
              <button className="btn btn-sm btn-secondary" style={{ borderRadius: 999, height: 44 }}
                onClick={() => { setBuscar(''); setCategoriaActiva(''); }}>
                Limpiar
              </button>
            )}
          </div>
        </section>

        {/* ══════ CATEGORÍAS ── Navegación limpia ── */}
        {!hayFiltro && (
          <section style={{ marginBottom: 40 }}>
            <div style={{
              display: 'flex', gap: 0, justifyContent: 'center',
              flexWrap: 'wrap', borderBottom: '1px solid var(--cream-dark)',
            }}>
              {categorias.map(cat => {
                const count = porCategoria[cat]?.length || 0;
                const isActive = categoriaActiva === cat;
                return (
                  <button key={cat} onClick={() => {
                    setCategoriaActiva(isActive ? '' : cat);
                    if (!isActive) {
                      setTimeout(() => {
                        const el = document.getElementById(`cat-${cat}`);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 100);
                    }
                  }}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      padding: '14px 20px', fontSize: 13,
                      fontFamily: 'var(--font-body)',
                      fontWeight: isActive ? 500 : 400,
                      color: isActive ? 'var(--text-dark)' : 'var(--text-light)',
                      letterSpacing: '0.02em', textTransform: 'none',
                      borderBottom: isActive ? '1.5px solid var(--red)' : '1.5px solid transparent',
                      marginBottom: -1,
                      transition: 'color 0.2s ease, border-color 0.2s ease',
                    }}
                    onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = 'var(--text-dark)'; } }}
                    onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = 'var(--text-muted)'; } }}>
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ═══ DECLARACIÓN ── antes de los productos ═══ */}
        {!hayFiltro && (
          <section style={{ textAlign: 'center', marginBottom: 48, padding: '0 20px' }}>
            <div style={{
              width: 32, height: 1.5,
              background: 'var(--red)', opacity: 0.2,
              margin: '0 auto 16px',
            }} />
            <p style={{
              fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 400,
              color: 'var(--text-mid)', lineHeight: 1.6, maxWidth: 500,
              margin: '0 auto', fontStyle: 'italic',
              letterSpacing: '0.01em',
            }}>
              Pastas artesanales elaboradas día a día en Casa Central, Mendoza.
              Hechas a mano, sin conservantes, con la misma receta de siempre.
            </p>
            <div style={{
              width: 32, height: 1.5,
              background: 'var(--red)', opacity: 0.2,
              margin: '16px auto 0',
            }} />
          </section>
        )}

        {/* ══════ CONTENIDO PRINCIPAL ── Resultados o Home completo ── */}
        {hayFiltro ? (
          <section style={{ marginBottom: 48 }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--cream-dark)',
            }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600 }}>Resultados</h2>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{filtrados.length} productos</span>
            </div>
            {filtrados.length === 0 ? (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: 40, marginBottom: 8, opacity: 0.3 }}>🔍</div>
                <div>Sin resultados</div>
                <div style={{ fontSize: 13 }}>Probá con otros términos</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                {filtrados.map(p => <ProductCard key={p.id} producto={p} onAgregar={(prod) => { agregarAlCarrito(prod); addMsg(prod.nombre); }} />)}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* ══ DESTACADOS ══ */}
            <section id="destacados" style={{
              marginBottom: 56, padding: '28px 24px', marginLeft: -24, marginRight: -24,
              background: '#F5EDE4',
              borderRadius: 4, position: 'relative',
            }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <div style={{ width: 20, height: 1.5, background: 'var(--red)', opacity: 0.3 }} />
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600 }}>
                    Destacados
                  </h2>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 30 }}>
                  Los más elegidos por nuestros clientes
                </p>
              </div>
              {loading ? (
                <div style={{ padding: 40, textAlign: 'center' }}><Spinner size={28} /></div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                  {destacados.map(p => (
                    <div key={p.id} style={{ position: 'relative' }}>
                      <ProductCard producto={p} onAgregar={(prod) => { agregarAlCarrito(prod); addMsg(prod.nombre); }} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ══ POR CATEGORÍA ── Cada tipo de pasta en su sección ══ */}
            <section id="productos" style={{ marginBottom: 48 }}>
              <div style={{ marginBottom: 24, paddingTop: 4 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, marginBottom: 4 }}>
                  Productos
                </h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {productos.length} productos · Navegá por tipo de pasta
                </p>
              </div>

              {loading ? (
                <div style={{ padding: 40, textAlign: 'center' }}><Spinner size={28} /></div>
              ) : (
                <>
                  {categorias.map((cat) => {
                    const items = porCategoria[cat];
                    if (!items?.length) return null;
                    return (
                      <div key={cat} id={`cat-${cat}`} style={{ marginBottom: 56 }}>
                        {/* Encabezado de categoría */}
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14,
                        }}>
                          <h3 style={{
                            fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 600,
                            color: 'var(--text-dark)',
                            letterSpacing: '-0.01em',
                          }}>
                            {cat}
                          </h3>
                          <div style={{ flex: 1, height: 1, background: 'var(--cream-dark)' }} />
                          <span style={{ fontSize: 11, color: 'var(--text-light)', letterSpacing: '0.02em' }}>
                            {items.length}
                          </span>
                        </div>
                        {/* Grid de productos de esta categoría */}
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                          gap: 20,
                        }}>
                          {items.map(p => (
                            <ProductCard key={p.id} producto={p}
                              onAgregar={(prod) => { agregarAlCarrito(prod); addMsg(prod.nombre); }} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </section>

            {/* ══ SOBRE NOSOTROS ── Panel editorial ══ */}
            <section style={{ marginBottom: 48 }}>
              <div style={{
                background: 'linear-gradient(145deg, #F2EBE0 0%, #E8DDD0 100%)',
                borderRadius: 20, padding: '48px 36px', position: 'relative', overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.5)',
              }}>
                <div style={{
                  position: 'absolute', top: 0, right: 0, width: 200, height: 200,
                  background: 'radial-gradient(circle, rgba(160,30,20,0.06) 0%, transparent 70%)',
                }} />
                <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
                  <div style={{
                    fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 400,
                    color: 'var(--text-dark)', marginBottom: 8, opacity: 0.3,
                  }}>—</div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, marginBottom: 12, color: 'var(--text-dark)' }}>
                    Seis Pimientas
                  </h2>
                  <div style={{ width: 32, height: 1.5, background: 'var(--red)', margin: '0 auto 16px', opacity: 0.3 }} />
                  <p style={{ fontSize: 14, color: 'var(--text-mid)', lineHeight: 1.8, marginBottom: 8 }}>
                    Desde 1998 en Casa Central, Mendoza, elaboramos pastas artesanalmente con recetas que pasan de generación en generación. Sin conservantes, sin prisas, con el mismo respeto por el oficio de siempre.
                  </p>
                  <p style={{ fontSize: 13, color: 'var(--text-light)', lineHeight: 1.7 }}>
                    Ravioles, sorrentinos, ñoquis, tallarines, lasañas y salsas caseras. Todo fresco, todo hecho a mano.
                  </p>
                  <div style={{ marginTop: 16, display: 'flex', gap: 24, justifyContent: 'center', fontSize: 12, color: 'var(--text-light)' }}>
                    <span>Casa Central, Mendoza</span>
                    <span style={{ opacity: 0.3 }}>/</span>
                    <span>+54 9 261 555-0123</span>
                    <span style={{ opacity: 0.3 }}>/</span>
                    <span>info@seispimientas.com</span>
                  </div>
                </div>
              </div>
            </section>

            {/* ══ VALORES ── Grilla minimalista ══ */}
            <section style={{ marginBottom: 48 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {[
                  { label: 'Hecho a mano' },
                  { label: 'Receta tradicional' },
                  { label: 'Sin conservantes' },
                  { label: 'Pedido online' },
                ].map((item, i) => (
                  <div key={i} style={{
                    textAlign: 'center', padding: '24px 12px',
                    background: 'white', border: '1px solid var(--cream-dark)',
                    borderRadius: 14, transition: 'transform 0.2s',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.2em' }}>—</div>
                    <div style={{ fontSize: 14, fontWeight: 500, fontFamily: 'var(--font-display)' }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* ══ CTA WHATSAPP ── Elegante, sin emojis ══ */}
            <section style={{ marginBottom: 48, textAlign: 'center' }}>
              <div style={{
                background: 'linear-gradient(135deg, #1A3A1A, #2E7D32)',
                borderRadius: 20, padding: '36px 24px', color: 'white',
              }}>
                <div style={{ fontSize: 22, marginBottom: 8, opacity: 0.5 }}>—</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500, marginBottom: 8 }}>
                  Pedidos especiales
                </h3>
                <p style={{ opacity: 0.6, marginBottom: 16, fontSize: 14, fontWeight: 300 }}>
                  Comunicate por WhatsApp y te respondemos al instante
                </p>
                <a href="https://wa.me/5492615550123" target="_blank" rel="noopener noreferrer"
                  className="btn btn-lg"
                  style={{ background: 'white', color: '#1B5E20', fontWeight: 500, borderRadius: 999, textDecoration: 'none', padding: '0 28px', letterSpacing: '0.02em', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}>
                  WhatsApp
                </a>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
