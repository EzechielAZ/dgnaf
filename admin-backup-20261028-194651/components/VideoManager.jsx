import { useState } from 'react'
import { useAdminVideos } from '../hooks/useAdmin'
import { adminService } from '../services/adminService'
import styles from './VideoManager.module.css'

const TYPES = {
  permanente: 'Permanente',
  hebdomadaire: 'Hebdomadaire',
  presentation_produit: 'Presentation produit',
  marketing_affilie: 'Marketing affilie',
}
const STATUS = { brouillon: 'Brouillon', publie: 'Publiee', archive: 'Archivee' }

const EMPTY = {
  titre: '', description: '', url: '', thumbnail_url: '',
  duration_seconds: '', type: 'permanente', module: 'ecommerce',
  produit_id: '', restricted: false, date_expiration: '',
}

function Badge({ status }) {
  const cls = status === 'publie' ? styles.badgeSuccess
    : status === 'brouillon' ? styles.badgeWarning
    : styles.badgeNeutral
  return <span className={`${styles.badge} ${cls}`}>{STATUS[status] || status}</span>
}

function VideoForm({ initial, onClose, onSaved }) {
  const isEdit = !!initial?.id
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
    description: initial?.description ?? '',
    produit_id: initial?.produit_id ?? '',
    duration_seconds: initial?.duration_seconds != null ? String(initial.duration_seconds) : '',
    date_expiration: initial?.date_expiration ? initial.date_expiration.slice(0, 16) : '',
  }))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState([])
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadingThumb, setUploadingThumb] = useState(false)

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const extractDuration = (file) => new Promise(resolve => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); resolve(Math.round(v.duration)) }
    v.src = URL.createObjectURL(file)
  })

  const handleVideoUpload = async (file) => {
    setUploadingVideo(true)
    const { data, error } = await adminService.uploadFile(file, { preset: 'video' })
    if (error) setErrors([error])
    else {
      const duration = await extractDuration(file)
      setForm(prev => ({ ...prev, url: data.publicUrl, duration_seconds: String(duration) }))
    }
    setUploadingVideo(false)
  }

  const handleThumbUpload = async (file) => {
    setUploadingThumb(true)
    const { data, error } = await adminService.uploadFile(file, { preset: 'image', category: 'thumbnails' })
    if (error) setErrors([error])
    else setForm(prev => ({ ...prev, thumbnail_url: data.publicUrl }))
    setUploadingThumb(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true); setErrors([])

    const payload = {
      ...form,
      duration_seconds: form.duration_seconds ? Number(form.duration_seconds) : null,
      produit_id: form.produit_id || null,
      date_expiration: form.date_expiration || null,
    }

    const { data, error } = isEdit
      ? await adminService.updateVideo(initial.id, payload)
      : await adminService.createVideo(payload)

    setSaving(false)
    if (error) return setErrors([error.message])
    if (data?.success) { onSaved(); onClose() }
    else if (data?.errors) setErrors(data.errors)
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <header className={styles.modalHeader}>
          <h2>{isEdit ? 'Modifier la video' : 'Nouvelle video'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>Ã—</button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.field}>
            <span>Titre</span>
            <input value={form.titre} onChange={e => set('titre', e.target.value)} required />
          </label>

          <label className={styles.field}>
            <span>Description</span>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} />
          </label>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Type</span>
              <select value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="permanente">Permanente</option>
                <option value="hebdomadaire">Hebdomadaire</option>
                <option value="presentation_produit">Presentation produit</option>
                <option value="marketing_affilie">Marketing affilie</option>
              </select>
            </label>
            <label className={styles.field}>
              <span>Module</span>
              <select value={form.module} onChange={e => set('module', e.target.value)}>
                <option value="ecommerce">E-commerce</option>
                <option value="fondation">Fondation</option>
              </select>
            </label>
          </div>

          {form.type === 'presentation_produit' && (
            <label className={styles.field}>
              <span>ID produit (UUID)</span>
              <input value={form.produit_id} onChange={e => set('produit_id', e.target.value)} placeholder="uuid..." />
            </label>
          )}

          {form.type === 'hebdomadaire' && (
            <label className={styles.field}>
              <span>Date d'expiration</span>
              <input type="datetime-local" value={form.date_expiration}
                     onChange={e => set('date_expiration', e.target.value)} />
            </label>
          )}

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Fichier video</span>
              <div className={styles.fileRow}>
                <input type="file" accept="video/mp4,video/webm,video/quicktime"
                       onChange={e => {
                         if (e.target.files[0]) { handleVideoUpload(e.target.files[0]); e.target.value = '' }
                       }} />
                {uploadingVideo && <span className={styles.filePending}>...</span>}
                {form.url && <span className={styles.fileOk}>OK</span>}
              </div>
              {form.duration_seconds && <small className={styles.hint}>Duree : {form.duration_seconds}s</small>}
            </label>

            <label className={styles.field}>
              <span>Miniature</span>
              <div className={styles.fileRow}>
                <input type="file" accept="image/jpeg,image/png,image/webp"
                       onChange={e => {
                         if (e.target.files[0]) { handleThumbUpload(e.target.files[0]); e.target.value = '' }
                       }} />
                {uploadingThumb && <span className={styles.filePending}>...</span>}
                {form.thumbnail_url && <span className={styles.fileOk}>OK</span>}
              </div>
            </label>
          </div>

          <label className={styles.checkbox}>
            <input type="checkbox" checked={form.restricted}
                   onChange={e => set('restricted', e.target.checked)} />
            <span>Contenu reserve aux 18 ans et plus</span>
          </label>

          {errors.length > 0 && (
            <div className={styles.errors}>
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}

          <footer className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={styles.btnSecondary}>Annuler</button>
            <button type="submit" className={styles.btnPrimary} disabled={saving}>
              {saving ? 'Enregistrement...' : isEdit ? 'Enregistrer' : 'Creer'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default function VideoManager() {
  const { videos, loading, error, reload, publish, remove } = useAdminVideos()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const openCreate = () => { setEditing(null); setOpen(true) }
  const openEdit   = (v) => { setEditing(v); setOpen(true) }

  const handlePublish = async (id) => {
    const { data } = await publish(id)
    if (!data?.success) alert(data?.errors?.[0] || 'Erreur')
  }

  const handleArchive = async (id) => {
    if (!confirm('Archiver cette video ?')) return
    await remove(id, false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer definitivement ? Irreversible.')) return
    const { data } = await remove(id, true)
    if (!data?.success) alert((data?.errors?.[0] || 'Erreur') +
      (data?.blockers ? ` (${data.blockers.join(', ')})` : ''))
  }

  return (
    <>
      <div className={styles.toolbar}>
        <button onClick={openCreate} className={styles.btnPrimary}>+ Nouvelle video</button>
      </div>

      {loading && <div className={styles.state}>Chargement...</div>}
      {error   && <div className={styles.stateError}>{error}</div>}
      {!loading && !error && videos.length === 0 && (
        <div className={styles.state}>Aucune video pour le moment.</div>
      )}

      {!loading && videos.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Titre</th><th>Type</th><th>Module</th><th>Statut</th><th>Duree</th><th></th>
              </tr>
            </thead>
            <tbody>
              {videos.map(v => (
                <tr key={v.id}>
                  <td>
                    <div className={styles.titleCell}>
                      {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className={styles.thumb} />}
                      <span>{v.titre}</span>
                    </div>
                  </td>
                  <td>{TYPES[v.type] || v.type}</td>
                  <td>{v.module}</td>
                  <td>
                    <Badge status={v.statut} />
                    {v.restricted && <span className={styles.ageTag}>18+</span>}
                  </td>
                  <td>{v.duree || '-'}</td>
                  <td className={styles.actionsCell}>
                    <button className={styles.linkBtn} onClick={() => openEdit(v)}>Modifier</button>
                    {v.statut === 'brouillon' && (
                      <button className={styles.linkBtn} onClick={() => handlePublish(v.id)}>Publier</button>
                    )}
                    {v.statut === 'publie' && (
                      <button className={styles.linkBtnMuted} onClick={() => handleArchive(v.id)}>Archiver</button>
                    )}
                    <button className={styles.linkBtnDanger} onClick={() => handleDelete(v.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <VideoForm
          key={editing?.id || 'new'}
          initial={editing}
          onClose={() => setOpen(false)}
          onSaved={reload}
        />
      )}
    </>
  )
}
