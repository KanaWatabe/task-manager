const STATUS_COLORS = {
  '完了':   { bg: '#dcfce7', text: '#166534', border: '#86efac' },
  '対応中': { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
  '未対応': { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' },
}

export default function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || { bg: '#f3f4f6', text: '#374151', border: '#d1d5db' }
  return (
    <span className="status-badge" style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
      {status}
    </span>
  )
}
