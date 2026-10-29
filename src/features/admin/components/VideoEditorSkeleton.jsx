import styles from './VideoEditorSkeleton.module.css'

function Bone({ w, h, radius = 6, style }) {
  return (
    <span
      className={styles.bone}
      style={{ width: w, height: h, borderRadius: radius, ...style }}
    />
  )
}

export default function VideoEditorSkeleton({ onClose }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <Bone w={180} h={20} />
            <Bone w={260} h={14} style={{ marginTop: 8 }} />
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Annuler le chargement"
          >
            ×
          </button>
        </header>

        <div className={styles.body}>
          <div className={styles.section}>
            <Bone w={110} h={11} />
            <div className={styles.fieldGap}>
              <Bone w={60} h={13} />
              <Bone w="100%" h={40} radius={8} />
            </div>
            <div className={styles.fieldGap}>
              <Bone w={80} h={13} />
              <Bone w="100%" h={140} radius={8} />
            </div>
          </div>

          <div className={styles.section}>
            <Bone w={100} h={11} />
            <div className={styles.typeGrid}>
              {[0, 1, 2, 3].map(i => (
                <Bone key={i} w="100%" h={72} radius={10} />
              ))}
            </div>
            <div className={styles.row}>
              <div className={styles.fieldGap}>
                <Bone w={60} h={13} />
                <Bone w="100%" h={40} radius={8} />
              </div>
              <div className={styles.fieldGap}>
                <Bone w={90} h={13} />
                <Bone w="100%" h={40} radius={8} />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <Bone w={60} h={11} />
            <div className={styles.fieldGap}>
              <Bone w={100} h={13} />
              <Bone w="100%" h={96} radius={10} />
            </div>
            <div className={styles.fieldGap}>
              <Bone w={80} h={13} />
              <Bone w="100%" h={220} radius={10} />
            </div>
          </div>
        </div>

        <footer className={styles.footer}>
          <Bone w={100} h={40} radius={8} />
          <Bone w={180} h={40} radius={8} />
        </footer>
      </div>
    </div>
  )
}