import SequenceManager from '../components/SequenceManager'
import styles from './AdminSequence.module.css'

export default function AdminSequence() {
  return (
    <div>
      <header className={styles.pageHeader}>
        <h1 className={styles.title}>Parcours Vidéo</h1>
        <p className={styles.subtitle}>
          Organisez l’ordre des vidéos hebdomadaires et leur délai de déblocage
        </p>
      </header>
      <SequenceManager />
    </div>
  )
}