import { useState } from 'react'
import { toggleShopPause } from '../services/shopService'

export default function ShopDangerZone({ shop, onChanged }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const isActive = shop.statut === 'active'
  const isPaused = shop.statut === 'paused'
  const canToggle = isActive || isPaused

  if (!canToggle) return null

  async function handleToggle() {
    setError(null)
    setLoading(true)
    try {
      await toggleShopPause(isActive)
      onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section style={styles.section}>
      <h3 style={styles.title}>
        {isActive ? 'Mettre ma boutique en pause' : 'Réactiver ma boutique'}
      </h3>
      <p style={styles.desc}>
        {isActive
          ? 'Ta boutique deviendra invisible publiquement. Tes produits ne seront plus achetables. Tu pourras la réactiver à tout moment.'
          : 'Ta boutique redeviendra visible et tes produits à nouveau achetables.'}
      </p>

      {error && <div style={styles.error}>{error}</div>}

      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        style={isActive ? styles.btnPause : styles.btnResume}
      >
        {loading ? 'Traitement…' : isActive ? 'Mettre en pause' : 'Réactiver ma boutique'}
      </button>
    </section>
  )
}

const styles = {
  section: { padding: 22, background: '#fff', border: '1px solid #FDE68A', borderRadius: 12, display: 'flex', flexDirection: 'column', gap: 12 },
  title: { margin: 0, fontSize: 15, fontWeight: 700, color: '#111827' },
  desc: { margin: 0, fontSize: 13, color: '#6B7280', lineHeight: 1.55 },
  error: { padding: '10px 14px', background: '#FEE2E2', color: '#991B1B', borderRadius: 8, fontSize: 12.5, fontWeight: 600 },
  btnPause: { alignSelf: 'flex-start', padding: '11px 20px', background: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  btnResume: { alignSelf: 'flex-start', padding: '11px 20px', background: '#DCFCE7', color: '#166534', border: '1px solid #86EFAC', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
}