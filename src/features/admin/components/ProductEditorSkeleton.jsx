import styles from './ProductEditorSkeleton.module.css'

function Bone({ w, h, radius = 6, style }) {
  return <span className={styles.bone} style={{ width: w, height: h, borderRadius: radius, ...style }} />
}

export default function ProductEditorSkeleton({ onClose }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <Bone w={200} h={20} />
            <Bone w={280} h={14} style={{ marginTop: 8 }} />
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Annuler">×</button>
        </header>

        <div className={styles.body}>
          <div className={styles.section}>
            <Bone w={110} h={11} />
            <div className={styles.fieldGap}><Bone w={60} h={13} /><Bone w="100%" h={40} radius={8} /></div>
            <div className={styles.fieldGap}><Bone w={130} h={13} /><Bone w="100%" h={64} radius={8} /></div>
            <div className={styles.fieldGap}><Bone w={150} h={13} /><Bone w="100%" h={140} radius={8} /></div>
          </div>

          <div className={styles.section}>
            <Bone w={130} h={11} />
            <Bone w="100%" h={220} radius={10} />
          </div>

          <div className={styles.section}>
            <Bone w={60} h={11} />
            <Bone w="100%" h={48} radius={10} />
            <div className={styles.row}>
              <div className={styles.fieldGap}><Bone w={100} h={13} /><Bone w="100%" h={40} radius={8} /></div>
              <div className={styles.fieldGap}><Bone w={100} h={13} /><Bone w="100%" h={40} radius={8} /></div>
            </div>
            <div className={styles.fieldGap}><Bone w={140} h={13} /><Bone w="100%" h={40} radius={8} /></div>
            <Bone w="100%" h={92} radius={10} />
          </div>
        </div>

        <footer className={styles.footer}>
          <Bone w={100} h={40} radius={8} />
          <Bone w={200} h={40} radius={8} />
        </footer>
      </div>
    </div>
  )
}