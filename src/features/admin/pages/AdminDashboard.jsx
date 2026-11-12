import { Link } from 'react-router-dom'
import { useAdminStats } from '../hooks/useAdmin'
import WelcomeBanner from '../components/WelcomeBanner'
import AmbassadorWidget from '../components/AmbassadorWidget'
import styles from './AdminDashboard.module.css'

function Card({ to, label, value, sub, ratio }) {
  const content = (
    <>
      <div className={styles.cardLabel}>{label}</div>
      <div className={styles.cardValue}>{value}</div>
      {ratio != null && (
        <div className={styles.bar}><i style={{ width: `${Math.round(ratio * 100)}%` }} /></div>
      )}
      {sub && <div className={styles.cardSub}>{sub}</div>}
    </>
  )
  return to
    ? <Link to={to} className={`${styles.card} ${styles.cardLink}`}>{content}</Link>
    : <div className={styles.card}>{content}</div>
}

export default function AdminDashboard() {
  const { data: stats, loading, error } = useAdminStats()

  return (
    <div>
      <WelcomeBanner />

      {/* ── Stats ── */}
      {loading && (
        <div className={styles.grid}>
          {[0, 1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}

      {stats && (
        <div className={styles.grid}>
          <Card to="/admin/videos" label={'Vidéos'} value={stats.videos.total}
                ratio={stats.videos.total ? stats.videos.published / stats.videos.total : 0}
                sub={`${stats.videos.published} publiées, ${stats.videos.draft} en brouillon`} />
          <Card to="/admin/products" label="Produits" value={stats.products.total}
                ratio={stats.products.total ? stats.products.active / stats.products.total : 0}
                sub={`${stats.products.active} actifs, ${stats.products.draft} inactifs`} />
          <Card label="Utilisateurs" value={stats.users} />
          <Card label="Commandes" value={stats.orders} />
        </div>
      )}

      {/* ── Widget Ambassadeurs (après les stats) ── */}
      <div style={{ marginTop: 24 }}>
        <AmbassadorWidget />
      </div>
    </div>
  )
}