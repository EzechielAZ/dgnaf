import VideoManager from '../components/VideoManager'
import styles from './AdminVideos.module.css'

export default function AdminVideos() {
  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Videos</h1>
        <p className={styles.subtitle}>Gerez le catalogue video de la plateforme</p>
      </header>
      <VideoManager />
    </div>
  )
}
