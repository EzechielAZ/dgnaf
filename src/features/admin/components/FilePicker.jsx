import { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, X, Image as ImageIcon, Film } from 'lucide-react'
import styles from './FilePicker.module.css'

function friendly(err) {
  const msg = (err && err.message) || String(err || '')
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Envoi impossible. Vérifiez la connexion et le CORS du bucket.'
  }
  return msg || 'Erreur pendant l’envoi.'
}

export default function FilePicker({ accept, kind = 'image', value, onFile, onBusy, hint }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')

  const setBusyBoth = (b) => { setBusy(b); onBusy?.(b) }

  const handleFiles = useCallback(async (file) => {
    if (!file) return
    setName(file.name)
    setError('')
    setBusyBoth(true)
    try {
      await onFile(file)
    } catch (err) {
      console.error('[FilePicker]', err)
      setError(friendly(err))
    } finally {
      setBusyBoth(false)
    }
  }, [onFile])

  const onInputChange = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (f) handleFiles(f)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleFiles(f)
  }

  const onDragOver = (e) => { e.preventDefault(); if (!dragging) setDragging(true) }
  const onDragLeave = (e) => { e.preventDefault(); setDragging(false) }

  const clear = () => {
    setError('')
    setName('')
    // On prévient le parent via onFile(null) ? Non, on ne peut pas "clear" facilement.
    // On laisse l'utilisateur remplacer par un autre fichier.
  }

  const hasFile = !!value
  const Icon = kind === 'video' ? Film : ImageIcon

  return (
    <div className={styles.root}>
      {hasFile && kind === 'image' ? (
        <motion.div
          className={styles.previewCard}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.15 }}
        >
          <img src={value} alt="" className={styles.previewImg} />
          <div className={styles.previewOverlay}>
            <button type="button" className={styles.previewBtn} onClick={() => inputRef.current?.click()}>
              Changer
            </button>
          </div>
          {busy && (
            <div className={styles.previewBusy}>
              <span className={styles.spinner} />
              <span>Envoi…</span>
            </div>
          )}
        </motion.div>
      ) : hasFile && kind === 'video' ? (
        <div className={styles.videoReady}>
          <div className={styles.videoIcon}><Film size={20} strokeWidth={1.8} /></div>
          <div className={styles.videoText}>
            <span className={styles.videoTitle}>Vidéo prête</span>
            {name && <span className={styles.videoName}>{name}</span>}
            {hint && <span className={styles.videoHint}>{hint}</span>}
          </div>
          <button type="button" className={styles.videoChange} onClick={() => inputRef.current?.click()}>
            Changer
          </button>
          {busy && <span className={styles.spinner} />}
        </div>
      ) : (
        <motion.button
          type="button"
          className={`${styles.dropzone} ${dragging ? styles.dragging : ''} ${busy ? styles.busy : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => !busy && inputRef.current?.click()}
          whileHover={!busy ? { scale: 1.005 } : undefined}
          whileTap={!busy ? { scale: 0.995 } : undefined}
          disabled={busy}
        >
          {busy ? (
            <div className={styles.dropContent}>
              <span className={styles.spinner} />
              <span className={styles.dropText}>Envoi en cours…</span>
              {name && <span className={styles.dropSub}>{name}</span>}
            </div>
          ) : (
            <div className={styles.dropContent}>
              <span className={styles.dropIcon}>
                <Icon size={20} strokeWidth={1.6} />
              </span>
              <span className={styles.dropText}>
                {dragging ? 'Déposez le fichier ici' : 'Cliquez ou glissez un fichier'}
              </span>
              <span className={styles.dropSub}>
                {kind === 'video' ? 'MP4, WebM, MOV' : 'JPG, PNG, WebP'}
              </span>
            </div>
          )}
        </motion.button>
      )}

      {error && <p className={styles.error}>{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={onInputChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}