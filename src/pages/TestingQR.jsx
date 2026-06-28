// src/pages/TestingQR.jsx — QR para emulador/testing
import { useState, useEffect } from 'react';

export default function TestingQR() {
  const [url, setUrl] = useState('');
  const [qrImg, setQrImg] = useState('');
  const [ips, setIps] = useState([]);

  useEffect(() => {
    // Obtener IPs locales
    try {
      const conn = new RTCPeerConnection({ iceServers: [] });
      conn.createDataChannel('');
      conn.createOffer().then(offer => conn.setLocalDescription(offer));
      conn.onicecandidate = (e) => {
        if (e.candidate) {
          const ipMatch = e.candidate.candidate.match(/(\d+\.\d+\.\d+\.\d+)/);
          if (ipMatch && !ipMatch[1].startsWith('127')) {
            setIps(prev => prev.includes(ipMatch[1]) ? prev : [...prev, ipMatch[1]]);
          }
        }
      };
    } catch {}

    const u = window.location.origin;
    setUrl(u);
    // QR code via API
    setQrImg(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(u)}`);
  }, []);

  return (
    <div style={{ padding: '40px 20px', maxWidth: 400, margin: '0 auto', textAlign: 'center' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, marginBottom: 8 }}>
        🧪 Testing QR
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Escaneá con el emulador o celular en la misma red WiFi
      </p>

      {qrImg && (
        <div style={{
          background: 'white', borderRadius: 16, padding: 16,
          display: 'inline-block', boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          marginBottom: 20,
        }}>
          <img src={qrImg} alt="QR" style={{ width: 260, height: 260, display: 'block' }} />
        </div>
      )}

      <div style={{
        background: 'var(--cream)', borderRadius: 'var(--radius)',
        padding: '14px 18px', marginBottom: 12, textAlign: 'left',
      }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>URL del shop</div>
        <div style={{ fontSize: 14, fontWeight: 600, wordBreak: 'break-all' }}>{url}</div>
      </div>

      {ips.length > 0 && (
        <div style={{
          background: 'var(--cream)', borderRadius: 'var(--radius)',
          padding: '14px 18px', marginBottom: 12, textAlign: 'left',
        }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
            IPs locales (red WiFi)
          </div>
          {ips.map(ip => (
            <div key={ip} style={{ fontSize: 14, fontWeight: 500 }}>
              🌐 {ip}:5174
            </div>
          ))}
        </div>
      )}

      <div style={{
        background: '#FCECEA', borderRadius: 'var(--radius)',
        padding: '14px 18px', textAlign: 'left', fontSize: 12, color: 'var(--red)',
        lineHeight: 1.6,
      }}>
        <strong>⚠️ Requisitos:</strong><br />
        • El emulador/celular debe estar en la misma red WiFi<br />
        • El puerto 5174 debe estar accesible (firewall)<br />
        • Si no funciona, probá con la IP local directa
      </div>
    </div>
  );
}
