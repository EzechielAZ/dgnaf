const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const fmtCurrency = (v) => `${fmt.format(Math.round(v || 0))} F`

export default function ShopStatsCards({ totals, loading }) {
  if (loading) return <div style={styles.grid}>{[1,2,3,4].map(i => <div key={i} style={{ ...styles.card, ...styles.skeleton }} />)}</div>

  const t = totals || {}
  const cards = [
    { label: 'Revenu (30 j)',   value: fmtCurrency(t.revenue),            accent: '#16A34A' },
    { label: 'Commandes',        value: fmt.format(t.orders_count || 0),  accent: '#7C4DEA' },
    { label: 'Articles vendus',  value: fmt.format(t.items_sold || 0),    accent: '#0EA5E9' },
    { label: 'Commission plateforme', value: fmtCurrency(t.commission_platform), accent: '#F59E0B' },
  ]

  return (
    <div style={styles.grid}>
      {cards.map((c) => (
        <div key={c.label} style={styles.card}>
          <span style={{ ...styles.bar, background: c.accent }} />
          <p style={styles.label}>{c.label}</p>
          <p style={styles.value}>{c.value}</p>
        </div>
      ))}
    </div>
  )
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 },
  card: { position: 'relative', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: '18px 20px 18px 22px', overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  label: { margin: 0, fontSize: 11.5, color: '#6B7280', fontWeight: 600, letterSpacing: '-0.005em' },
  value: { margin: '8px 0 0', fontSize: 22, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' },
  skeleton: { height: 84, background: 'linear-gradient(90deg, #F3F4F6 25%, #E5E7EB 50%, #F3F4F6 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },
}