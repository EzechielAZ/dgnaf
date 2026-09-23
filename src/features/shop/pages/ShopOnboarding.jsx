import { useNavigate } from 'react-router-dom'
import { useMyShop } from '..'
import ShopOnboardingForm from '../components/ShopOnboardingForm'

export default function ShopOnboarding() {
  const navigate = useNavigate()
  const { hasShop, loading } = useMyShop()

  if (loading) {
    return <div style={styles.page}><p style={styles.loading}>Vérification…</p></div>
  }

  if (hasShop) {
    navigate('/vendeur', { replace: true })
    return null
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <p style={styles.eyebrow}>Espace vendeur</p>
        <h1 style={styles.title}>Ouvre ta boutique</h1>
        <p style={styles.subtitle}>
          Renseigne les informations de ta boutique. Une fois validée par notre équipe,
          tu pourras publier tes produits et commencer à vendre.
        </p>
      </header>

      <ShopOnboardingForm onCreated={() => navigate('/vendeur')} />
    </div>
  )
}

const styles = {
  page: { maxWidth: 900, margin: '0 auto', padding: '40px 24px 80px' },
  header: { marginBottom: 32 },
  eyebrow: { margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#7C4DEA' },
  title: { margin: '8px 0 10px', fontSize: 28, fontWeight: 700, color: '#111827', letterSpacing: '-0.02em' },
  subtitle: { margin: 0, fontSize: 14, color: '#6B7280', lineHeight: 1.6, maxWidth: 520 },
  loading: { textAlign: 'center', padding: 40, color: '#6B7280' },
}