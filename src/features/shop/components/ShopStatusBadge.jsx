const STYLES = {
  pending:   { bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B', label: 'En attente' },
  active:    { bg: '#DCFCE7', color: '#166534', dot: '#22C55E', label: 'Active' },
  paused:    { bg: '#E0E7FF', color: '#3730A3', dot: '#6366F1', label: 'En pause' },
  inactive:  { bg: '#F3F4F6', color: '#374151', dot: '#9CA3AF', label: 'Inactive' },
  suspended: { bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444', label: 'Suspendue' },
}

export default function ShopStatusBadge({ statut, size = 'md' }) {
  const s = STYLES[statut] || STYLES.inactive
  const padding = size === 'sm' ? '4px 9px' : '6px 12px'
  const fontSize = size === 'sm' ? 11 : 12

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding,
        borderRadius: 6,
        background: s.bg,
        color: s.color,
        fontSize,
        fontWeight: 700,
        letterSpacing: '-0.005em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: s.dot,
          flexShrink: 0,
        }}
      />
      {s.label}
    </span>
  )
}