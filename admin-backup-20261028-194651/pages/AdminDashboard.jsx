import { useAdminStats } from '../hooks/useAdmin'
import styles from './AdminDashboard.module.css'

const Card = ({ label, value, sub }) => (
  <div className={styles.card}>
    <div className={styles.cardLabel}>{label}</div>
    <div className={styles.cardValue}>{value}</div>
    {sub && <div className={styles.cardSub}>{sub}</div>}
  </div>
)

export default function AdminDashboard() {
  const { data: stats, loading, error } = useAdminStats()

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Vue d'ensemble</h1>
        <p className={styles.subtitle}>Etat actuel de la plateforme</p>
      </header>

      {loading && <div className={styles.state}>Chargement...</div>}
      {error   && <div className={styles.stateError}>{error}</div>}

      {stats && (
        <div className={styles.grid}>
          <Card label="Videos"   value={stats.videos.total}
                sub={`${stats.videos.published} publiees Â· ${stats.videos.draft} brouillons`} />
          <Card label="Produits" value={stats.products.total}
                sub={`${stats.products.active} actifs Â· ${stats.products.draft} inactifs`} />
          <Card label="Utilisateurs" value={stats.users} />
          <Card label="Commandes"    value={stats.orders} />
        </div>
      )}
    </div>
  )
}
