import { useState, useEffect } from 'react';

export default function CartIcon() {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const update = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('shop_cart') || '[]');
        setTotal(cart.reduce((s, i) => s + (i.cantidad || 0), 0));
      } catch { setTotal(0); }
    };
    update();
    window.addEventListener('storage', update);
    const iv = setInterval(update, 1500);
    return () => { window.removeEventListener('storage', update); clearInterval(iv); };
  }, []);

  return (
    <span style={{
      position: 'relative', display: 'inline-flex',
      alignItems: 'center', justifyContent: 'center',
      padding: '6px', cursor: 'pointer',
      color: 'rgba(255,255,255,0.55)',
      transition: 'color 0.2s',
    }}
      onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
      onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.55)'}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      {total > 0 && (
        <span style={{
          position: 'absolute', top: 0, right: 0,
          background: '#C0392B', color: 'white',
          fontSize: 9, fontWeight: 600,
          minWidth: 16, height: 16,
          borderRadius: 999, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          lineHeight: 1, padding: '0 3px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
        }}>
          {total > 99 ? '99' : total}
        </span>
      )}
    </span>
  );
}
