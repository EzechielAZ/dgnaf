import useMyShop from '../hooks/useMyShop'
import ShopSettingsForm from '../components/ShopSettingsForm'
import ShopDangerZone from '../components/ShopDangerZone'

export default function ShopSettingsPage() {
  const { loading, hasShop, shop, primaryCategory, secondaryCategories, refresh } = useMyShop()

  if (loading) {
    return <div style={styles.loading}>Chargement…</div>
  }

  if (!hasShop) return null

  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <h2 style={styles.title}>Paramètres de la boutique</h2>
        <p style={styles.subtitle}>
          Complète les informations de ta boutique pour rassurer tes clients et améliorer ta visibilité.
        </p>
      </header>

      <ShopSettingsForm
        shop={shop}
        primaryCategory={primaryCategory}
        secondaryCategories={secondaryCategories}
        onSaved={refresh}
      />

      <ShopDangerZone shop={shop} onChanged={refresh} />
    </div>
  )
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { marginBottom: 4 },
  title: { margin: 0, fontSize: 22, fontWeight: 700, color: '#111827', letterSpacing: '-0.015em' },
  subtitle: { margin: '6px 0 0', fontSize: 13.5, color: '#6B7280' },
  loading: { padding: 60, textAlign: 'center', color: '#6B7280', fontSize: 14 },
}