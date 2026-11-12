import { Link } from 'react-router-dom'
import { Users, ArrowRight, Clock } from 'lucide-react'
import { useAdminAmbassadors } from '../hooks/useAdminAmbassadors'
import styles from './AmbassadorWidget.module.css'

export default function AmbassadorWidget() {
  const { ambassadors, invitations, loading } = useAdminAmbassadors()

  if (loading) return <div className={styles.skeleton} />

  return (
    <div className={styles.widget}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>
          <Users size={20} />
        </div>
        <div>
          <h2 className={styles.title}>Ambassadeurs</h2>
          <p className={styles.subtitle}>Gérez votre réseau et les invitations</p>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.statBox}>
          <span className={styles.statValue}>{ambassadors?.length || 0}</span>
          <span className={styles.statLabel}>Actifs</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statValue}>{invitations?.filter(i => i.status === 'pending').length || 0}</span>
          <span className={styles.statLabel}>En attente</span>
        </div>
      </div>

      <Link to="/admin/ambassadors" className={styles.action}>
        Gérer les ambassadeurs
        <ArrowRight size={14} />
      </Link>
    </div>
  )
}