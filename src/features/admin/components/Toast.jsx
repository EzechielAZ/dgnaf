import { useEffect } from 'react'
import styles from './Toast.module.css'

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [toast, onClose])

  if (!toast) return null

  return (
    <div className={`${styles.toast} ${toast.type === 'error' ? styles.error : styles.success}`}>
      <span className={styles.icon}>{toast.type === 'error' ? '!' : '✓'}</span>
      <span className={styles.text}>{toast.message}</span>
    </div>
  )
}