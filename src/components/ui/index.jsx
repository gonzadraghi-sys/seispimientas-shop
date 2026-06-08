export function Spinner({ size = 24, color }) {
  return (
    <div className="spinner"
      style={{ width: size, height: size, borderTopColor: color || undefined }} />
  );
}

export function Empty({ icon = '📭', message, sub }) {
  return (
    <div style={{ padding: 40, textAlign: 'center' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-dark)' }}>{message}</div>
      {sub && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>{sub}</div>}
    </div>
  );
}
