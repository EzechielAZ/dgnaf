import { useRef, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { uploadImage } from '../../../shared/lib/cloudflare'

export default function ProductImageUploader({ images, onChange, disabled }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({})
  const [error, setError] = useState(null)

  async function handleFiles(files) {
    if (!files?.length) return
    setError(null)
    setUploading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      const folder = `users/${user.id}/products`
      const newImages = [...images]

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const key = `${file.name}-${i}`
        setProgress((p) => ({ ...p, [key]: 0 }))

        const { url } = await uploadImage(file, folder, (pct) => {
          setProgress((prev) => ({ ...prev, [key]: pct }))
        })

        newImages.push({
          url,
          position: newImages.length,
          is_primary: newImages.length === 0,
          alt_text: '',
        })
      }

      onChange(newImages)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      setProgress({})
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function move(idx, dir) {
    const next = [...images]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    onChange(next.map((img, i) => ({ ...img, position: i })))
  }

  function setPrimary(idx) {
    onChange(images.map((img, i) => ({ ...img, is_primary: i === idx })))
  }

  function remove(idx) {
    const next = images.filter((_, i) => i !== idx)
    // Si on supprime l'image principale, la première devient principale
    if (images[idx]?.is_primary && next.length > 0) {
      next[0].is_primary = true
    }
    onChange(next.map((img, i) => ({ ...img, position: i })))
  }

  return (
    <div style={styles.wrap}>
      <label style={styles.label}>Images du produit</label>

      {images.length > 0 && (
        <div style={styles.grid}>
          {images.map((img, idx) => (
            <div key={img.url} style={styles.cell}>
              <img src={img.url} alt="" style={styles.img} />
              {img.is_primary && <span style={styles.primaryBadge}>Principale</span>}
              <div style={styles.controls}>
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} style={styles.ctrlBtn} title="Déplacer à gauche">‹</button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === images.length - 1} style={styles.ctrlBtn} title="Déplacer à droite">›</button>
                {!img.is_primary && (
                  <button type="button" onClick={() => setPrimary(idx)} style={styles.ctrlBtnPrimary} title="Définir principale">★</button>
                )}
                <button type="button" onClick={() => remove(idx)} style={styles.ctrlBtnDelete} title="Supprimer">×</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFiles(Array.from(e.target.files || []))}
        disabled={disabled || uploading}
        style={{ display: 'none' }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        style={styles.uploadBtn}
      >
        {uploading ? 'Upload en cours…' : '+ Ajouter des images'}
      </button>

      {Object.keys(progress).length > 0 && (
        <div style={styles.progressList}>
          {Object.entries(progress).map(([k, pct]) => (
            <div key={k} style={styles.progressRow}>
              <span style={styles.progressLabel}>{k.split('-')[0]}</span>
              <div style={styles.progressBar}><div style={{ ...styles.progressFill, width: `${pct}%` }} /></div>
              <span style={styles.progressPct}>{pct}%</span>
            </div>
          ))}
        </div>
      )}

      {error && <p style={styles.error}>{error}</p>}

      <p style={styles.hint}>
        La première image sert de vignette principale. Elle apparaîtra dans le catalogue.
      </p>
    </div>
  )
}

const styles = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 12 },
  label: { fontSize: 13, fontWeight: 600, color: '#374151' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 },
  cell: { position: 'relative', aspectRatio: '1 / 1', borderRadius: 10, overflow: 'hidden', border: '1px solid #E5E7EB', background: '#F9FAFB' },
  img: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  primaryBadge: { position: 'absolute', top: 6, left: 6, padding: '3px 8px', background: 'rgba(124,77,234,0.95)', color: '#fff', fontSize: 10, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', borderRadius: 4 },
  controls: { position: 'absolute', bottom: 0, left: 0, right: 0, display: 'flex', gap: 3, padding: 6, background: 'linear-gradient(0deg, rgba(0,0,0,0.65), transparent)', justifyContent: 'center' },
  ctrlBtn: { width: 24, height: 24, borderRadius: 6, background: 'rgba(255,255,255,0.9)', border: 'none', color: '#111827', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },
  ctrlBtnPrimary: { width: 24, height: 24, borderRadius: 6, background: '#F5B544', border: 'none', color: '#fff', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },
  ctrlBtnDelete: { width: 24, height: 24, borderRadius: 6, background: '#EF4444', border: 'none', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 },
  uploadBtn: { alignSelf: 'flex-start', padding: '10px 16px', background: '#F5F3FF', color: '#7C4DEA', border: '1px dashed #A78BFA', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  progressList: { display: 'flex', flexDirection: 'column', gap: 6 },
  progressRow: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, color: '#6B7280' },
  progressLabel: { flex: '0 0 100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  progressBar: { flex: 1, height: 5, background: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #7C4DEA, #4A2FC0)', transition: 'width 0.2s' },
  progressPct: { flex: '0 0 40px', textAlign: 'right', fontFamily: 'monospace' },
  error: { margin: 0, fontSize: 12.5, color: '#B91C1C', fontWeight: 600 },
  hint: { margin: 0, fontSize: 12, color: '#6B7280' },
}