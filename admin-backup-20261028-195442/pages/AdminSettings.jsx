import { useAdminSettings } from '../hooks/useAdmin'
import styles from './AdminSettings.module.css'

export default function AdminSettings() {
  const { data: settings, loading, error } = useAdminSettings()

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Parametres</h1>
        <p className={styles.subtitle}>Configuration globale de la plateforme</p>
      </header>

      {loading && <div className={styles.state}>Chargement...</div>}
      {error   && <div className={styles.stateError}>{error}</div>}

      {settings && (
        <div className={styles.list}>
          {settings.map(s => (
            <div key={s.key} className={styles.row}>
              <div className={styles.key}>{s.key}</div>
              <div className={styles.value}>{String(s.value)}</div>
              {s.description && <div className={styles.desc}>{s.description}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
