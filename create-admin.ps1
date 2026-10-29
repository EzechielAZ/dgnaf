# ===============================================================
# fix-admin-ui.ps1  -  v2
#  1. Accents / caracteres speciaux : ce script est en ASCII PUR.
#     Les accents sont ecrits en entites JSX (&eacute;) ou en
#     echappements JS (\u00e9) -> plus aucun probleme d'encodage.
#  2. Selection de fichier : nouveau composant FilePicker robuste
#     (bouton + input cache, erreurs visibles, plus de blocage).
#  3. Modales : plein ecran (largeur + hauteur), plus de bottom sheet.
#  4. Hooks : correctif unwrap() (liste vide / settings qui crash).
# Sauvegarde automatique avant ecriture.
# ===============================================================

$ErrorActionPreference = 'Stop'

$ProjectRoot = 'E:\FONDATION-ECOMMERCE\SRC'
$AdminDir    = Join-Path $ProjectRoot 'features\admin'

if (-not (Test-Path $AdminDir)) {
    Write-Host "ERREUR: dossier introuvable: $AdminDir" -ForegroundColor Red
    exit 1
}

$stamp  = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = Join-Path (Split-Path $ProjectRoot -Parent) "admin-backup-$stamp"
Copy-Item -Path $AdminDir -Destination $backup -Recurse
Write-Host "Sauvegarde : $backup" -ForegroundColor DarkGray

function Write-Utf8NoBom {
    param([string]$Path, [string]$Content)
    $dir = Split-Path $Path -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }
    if (-not $Content.EndsWith("`n")) { $Content += "`n" }
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
    Write-Host "  + $Path" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Correctifs admin v2 ===" -ForegroundColor Cyan
Write-Host ""

# ===============================================================
# hooks/useAdmin.js   (correctif unwrap)
# ===============================================================
$useAdminJS = @'
import { useState, useEffect, useCallback } from 'react'
import { adminService } from '../services/adminService'

function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const load = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const data = await fn()
      setState({ data, loading: false, error: null })
    } catch (e) {
      setState({ data: null, loading: false, error: e.message })
    }
  }, deps)
  useEffect(() => { load() }, [load])
  return { ...state, reload: load }
}

// Normalise la sortie des services qui retournent { data, error } (pattern Supabase)
function unwrap(state) {
  const payload = state.data
  const rows = Array.isArray(payload?.data) ? payload.data : []
  const supabaseErr = typeof payload?.error === 'string'
    ? payload.error
    : payload?.error?.message || null
  return {
    rows,
    loading: state.loading,
    error: state.error || supabaseErr || null,
    reload: state.reload,
  }
}

export const useAdminStats = () => useAsync(adminService.getStats)

export const useAdminVideos = () => {
  const state = useAsync(adminService.listVideos)
  const { rows, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    videos: rows,
    loading,
    error,
    reload,
    create:  wrap(adminService.createVideo),
    update:  wrap(adminService.updateVideo),
    publish: wrap(adminService.publishVideo),
    remove:  wrap(adminService.deleteVideo),
  }
}

export const useAdminProducts = () => {
  const state = useAsync(adminService.listProducts)
  const { rows, loading, error, reload } = unwrap(state)

  const wrap = (fn) => async (...args) => {
    const r = await fn(...args)
    if (r.data?.success) reload()
    return r
  }

  return {
    products: rows,
    loading,
    error,
    reload,
    create:  wrap(adminService.createProduct),
    update:  wrap(adminService.updateProduct),
    publish: wrap(adminService.publishProduct),
    remove:  wrap(adminService.deleteProduct),
  }
}

export const useAdminSettings = () => {
  const state = useAsync(adminService.listSettings)
  const { rows, loading, error } = unwrap(state)
  return { data: rows, loading, error }
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'hooks\useAdmin.js') -Content $useAdminJS

# ===============================================================
# components/AdminGuard.jsx
# ===============================================================
$adminGuardJSX = @'
import { Navigate } from 'react-router-dom'
import { useAdminGuard } from '../hooks/useAdminGuard'

export default function AdminGuard({ children }) {
  const { isAdmin, loading } = useAdminGuard()
  if (loading) {
    return (
      <div style={{
        minHeight: '100dvh', display: 'grid', placeItems: 'center',
        color: '#71717a', fontFamily: 'system-ui, sans-serif', fontSize: 14,
      }}>
        Chargement&hellip;
      </div>
    )
  }
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\AdminGuard.jsx') -Content $adminGuardJSX

# ===============================================================
# components/AdminLayout.jsx
# ===============================================================
$adminLayoutJSX = @'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import styles from './AdminLayout.module.css'

function Icon({ children, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

const NAV = [
  {
    to: '/admin', label: 'Accueil', end: true,
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    to: '/admin/videos', label: 'Vid\u00e9os',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M10 9.5v5l4.5-2.5z" />
      </>
    ),
  },
  {
    to: '/admin/products', label: 'Produits',
    icon: (
      <>
        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
      </>
    ),
  },
  {
    to: '/admin/settings', label: 'R\u00e9glages',
    icon: (
      <>
        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </>
    ),
  },
]

export default function AdminLayout() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const logout = () => navigate('/logout')

  return (
    <div className={styles.root}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>A</span>
          <span className={styles.brandName}>Afrignity</span>
        </div>
        <button className={styles.iconBtn} onClick={logout} aria-label={'Se d\u00e9connecter'}>
          <Icon>
            <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
            <path d="M10 17l5-5-5-5M15 12H4" />
          </Icon>
        </button>
      </header>

      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>A</span>
          <div>
            <div className={styles.brandName}>Afrignity</div>
            <div className={styles.brandSub}>Administration</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}
            >
              <Icon>{item.icon}</Icon>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.footer}>
          <div className={styles.userEmail} title={user?.email}>{user?.email}</div>
          <button className={styles.logout} onClick={logout}>Se d&eacute;connecter</button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>

      <nav className={styles.tabbar}>
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `${styles.tab} ${isActive ? styles.tabActive : ''}`}
          >
            <Icon size={22}>{item.icon}</Icon>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\AdminLayout.jsx') -Content $adminLayoutJSX

# ===============================================================
# components/FilePicker.jsx   (NOUVEAU - selection de fichier robuste)
# ===============================================================
$filePickerJSX = @'
import { useRef, useState } from 'react'
import styles from './FilePicker.module.css'

function friendly(err) {
  const msg = (err && err.message) || String(err || '')
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Envoi impossible vers le stockage. V\u00e9rifie la connexion et le CORS du bucket.'
  }
  return msg || 'Erreur pendant l\u2019envoi.'
}

/**
 * onFile(file) : async, doit lancer une Error en cas d'echec.
 * value        : URL actuelle (apercu).
 * onBusy(bool) : optionnel, pour bloquer le bouton Enregistrer pendant l'envoi.
 */
export default function FilePicker({ accept, kind = 'image', value, onFile, onBusy, hint }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')

  const setBusyBoth = (b) => { setBusy(b); if (onBusy) onBusy(b) }
  const pick = () => { if (inputRef.current) inputRef.current.click() }

  const handleChange = async (e) => {
    const input = e.target
    const file = input.files && input.files[0]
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
      input.value = ''
    }
  }

  let status = 'Aucun fichier'
  if (busy) status = name
  else if (value) status = name || 'Fichier pr\u00eat'

  return (
    <div className={styles.picker}>
      <div className={styles.preview}>
        {value && kind === 'image' && <img src={value} alt="" />}
        {value && kind === 'video' && <span className={styles.check}>{'\u2713'}</span>}
        {!value && <span className={styles.empty}>{kind === 'video' ? '\u25B6' : '\u25A2'}</span>}
      </div>

      <div className={styles.info}>
        <button type="button" className={styles.btn} onClick={pick} disabled={busy}>
          {busy ? 'Envoi en cours...' : value ? 'Changer le fichier' : 'Choisir un fichier'}
        </button>
        {error
          ? <div className={styles.error}>{error}</div>
          : <div className={styles.status}>{status}</div>}
        {hint && !error && <div className={styles.hint}>{hint}</div>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        style={{ display: 'none' }}
      />
    </div>
  )
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\FilePicker.jsx') -Content $filePickerJSX

$filePickerCSS = @'
.picker {
  display: flex; align-items: center; gap: 12px;
  padding: 10px; min-width: 0;
  border: 1px dashed var(--line-strong); border-radius: 12px;
  background: var(--surface);
}
.preview {
  flex: none; width: 56px; height: 56px; border-radius: 10px;
  background: #f1f1f3; overflow: hidden;
  display: grid; place-items: center;
}
.preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.empty { color: #b4b4bb; font-size: 20px; }
.check { color: var(--ok); font-size: 22px; font-weight: 700; }

.info { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.btn {
  min-height: 40px; padding: 0 14px;
  background: var(--accent-soft); color: var(--accent);
  border: none; border-radius: 10px;
  font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
}
.btn:disabled { opacity: 0.6; cursor: progress; }
.status, .hint, .error { max-width: 100%; font-size: 12px; line-height: 1.35; }
.status { color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hint   { color: var(--muted); }
.error  { color: var(--danger); font-weight: 500; }
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\FilePicker.module.css') -Content $filePickerCSS

# ===============================================================
# components/VideoManager.jsx
# ===============================================================
$videoManagerJSX = @'
import { useEffect, useState } from 'react'
import { useAdminVideos } from '../hooks/useAdmin'
import { adminService } from '../services/adminService'
import FilePicker from './FilePicker'
import styles from './VideoManager.module.css'

const TYPES = {
  permanente: 'Permanente',
  hebdomadaire: 'Hebdomadaire',
  presentation_produit: 'Pr\u00e9sentation produit',
  marketing_affilie: 'Marketing affili\u00e9',
}
const STATUS = { brouillon: 'Brouillon', publie: 'Publi\u00e9e', archive: 'Archiv\u00e9e' }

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

const extractDuration = (file) => new Promise(resolve => {
  const v = document.createElement('video')
  const url = URL.createObjectURL(file)
  const finish = (val) => { URL.revokeObjectURL(url); resolve(val) }
  const timer = setTimeout(() => finish(null), 8000)
  v.preload = 'metadata'
  v.onloadedmetadata = () => {
    clearTimeout(timer)
    finish(Number.isFinite(v.duration) ? Math.round(v.duration) : null)
  }
  v.onerror = () => { clearTimeout(timer); finish(null) }
  v.src = url
})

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

  // Plein ecran : bloque le scroll de la page + fermeture avec Echap
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const handleVideoUpload = async (file) => {
    const { data, error } = await adminService.uploadFile(file, { preset: 'video' })
    if (error) throw new Error(error)
    const duration = await extractDuration(file)
    setForm(prev => ({
      ...prev,
      url: data.publicUrl,
      duration_seconds: duration ? String(duration) : prev.duration_seconds,
    }))
  }

  const handleThumbUpload = async (file) => {
    const { data, error } = await adminService.uploadFile(file, { preset: 'image', category: 'thumbnails' })
    if (error) throw new Error(error)
    setForm(prev => ({ ...prev, thumbnail_url: data.publicUrl }))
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

  const uploading = uploadingVideo || uploadingThumb

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.modal}>
        <header className={styles.modalHeader}>
          <h2>{isEdit ? 'Modifier la vid\u00e9o' : 'Nouvelle vid\u00e9o'}</h2>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Fermer">&times;</button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formBody}>
            <div className={styles.formInner}>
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
                    <option value="presentation_produit">Pr&eacute;sentation produit</option>
                    <option value="marketing_affilie">Marketing affili&eacute;</option>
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

              <div className={styles.field}>
                <span>Fichier vid&eacute;o</span>
                <FilePicker
                  kind="video"
                  accept="video/mp4,video/webm,video/quicktime"
                  value={form.url}
                  onFile={handleVideoUpload}
                  onBusy={setUploadingVideo}
                  hint={form.duration_seconds ? `Dur\u00e9e : ${form.duration_seconds} s` : null}
                />
              </div>

              <div className={styles.field}>
                <span>Miniature</span>
                <FilePicker
                  kind="image"
                  accept="image/jpeg,image/png,image/webp"
                  value={form.thumbnail_url}
                  onFile={handleThumbUpload}
                  onBusy={setUploadingThumb}
                />
              </div>

              <label className={styles.checkbox}>
                <input type="checkbox" checked={form.restricted}
                       onChange={e => set('restricted', e.target.checked)} />
                <span>R&eacute;serv&eacute; aux 18 ans et plus</span>
              </label>
            </div>
          </div>

          <footer className={styles.modalFooter}>
            <div className={styles.footerInner}>
              {errors.length > 0 && (
                <div className={styles.errors}>
                  {errors.map((e, i) => <div key={i}>{e}</div>)}
                </div>
              )}
              <div className={styles.footerBtns}>
                <button type="button" onClick={onClose} className={styles.btnSecondary}>Annuler</button>
                <button type="submit" className={styles.btnPrimary} disabled={saving || uploading}>
                  {saving ? 'Enregistrement\u2026' : uploading ? 'Envoi en cours\u2026' : isEdit ? 'Enregistrer' : 'Cr\u00e9er'}
                </button>
              </div>
            </div>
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
  const closeForm  = () => setOpen(false)

  const handlePublish = async (id) => {
    const { data } = await publish(id)
    if (!data?.success) alert(data?.errors?.[0] || 'Erreur')
  }

  const handleArchive = async (id) => {
    if (!confirm('Archiver cette vid\u00e9o ?')) return
    await remove(id, false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer d\u00e9finitivement ? Irr\u00e9versible.')) return
    const { data } = await remove(id, true)
    if (!data?.success) alert((data?.errors?.[0] || 'Erreur') +
      (data?.blockers ? ` (${data.blockers.join(', ')})` : ''))
  }

  return (
    <>
      <div className={styles.toolbar}>
        <button onClick={openCreate} className={`${styles.btnPrimary} ${styles.fab}`}>+ Vid&eacute;o</button>
      </div>

      {loading && (
        <div className={styles.grid}>
          {[0, 1, 2].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}
      {!loading && !error && videos.length === 0 && (
        <div className={styles.state}>Aucune vid&eacute;o. Ajoutez la premi&egrave;re avec le bouton +.</div>
      )}

      {!loading && videos.length > 0 && (
        <div className={styles.grid}>
          {videos.map(v => (
            <article key={v.id} className={styles.card}>
              <div className={styles.media}>
                {v.thumbnail_url
                  ? <img src={v.thumbnail_url} alt="" className={styles.mediaImg} loading="lazy" />
                  : <span className={styles.mediaEmpty}>{'\u25B6'}</span>}
                {v.duree && <span className={styles.duration}>{v.duree}</span>}
              </div>

              <div className={styles.body}>
                <h3 className={styles.name}>{v.titre}</h3>
                <div className={styles.meta}>{TYPES[v.type] || v.type} - {v.module}</div>
                <div className={styles.chips}>
                  <Badge status={v.statut} />
                  {v.restricted && <span className={styles.ageTag}>18+</span>}
                </div>
              </div>

              <div className={styles.actions}>
                <button className={styles.act} onClick={() => openEdit(v)}>Modifier</button>
                {v.statut === 'brouillon' && (
                  <button className={`${styles.act} ${styles.actPrimary}`} onClick={() => handlePublish(v.id)}>Publier</button>
                )}
                {v.statut === 'publie' && (
                  <button className={`${styles.act} ${styles.actMuted}`} onClick={() => handleArchive(v.id)}>Archiver</button>
                )}
                <button className={`${styles.act} ${styles.actDanger}`} onClick={() => handleDelete(v.id)}>Supprimer</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {open && (
        <VideoForm
          key={editing?.id || 'new'}
          initial={editing}
          onClose={closeForm}
          onSaved={reload}
        />
      )}
    </>
  )
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\VideoManager.jsx') -Content $videoManagerJSX

# ===============================================================
# components/VideoManager.module.css  (partage avec ProductManager)
# ===============================================================
$managerCSS = @'
/* Boutons */
.btnPrimary {
  min-height: 44px; padding: 0 18px;
  background: var(--accent); color: #fff;
  border: none; border-radius: 10px;
  font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
  transition: filter 0.12s;
}
.btnPrimary:hover:not(:disabled) { filter: brightness(0.94); }
.btnPrimary:disabled { opacity: 0.5; cursor: not-allowed; }

.btnSecondary {
  min-height: 44px; padding: 0 18px;
  background: var(--surface); color: var(--text);
  border: 1px solid var(--line-strong); border-radius: 10px;
  font: inherit; font-size: 14px; font-weight: 500; cursor: pointer;
}
.btnSecondary:hover { background: var(--bg); }

/* Mobile : bouton flottant. Desktop : dans la barre d'outils */
.toolbar { display: flex; justify-content: flex-end; }
.fab {
  position: fixed; right: 16px;
  bottom: calc(74px + env(safe-area-inset-bottom, 0px));
  z-index: 25; height: 48px; border-radius: 999px; padding: 0 20px;
  box-shadow: 0 6px 20px rgba(15, 118, 110, 0.35);
}

/* Etats */
.state, .stateError {
  padding: 48px 20px; text-align: center; color: var(--muted); font-size: 14px;
  background: var(--surface); border: 1px dashed var(--line-strong); border-radius: 14px;
}
.stateError { color: var(--danger); border-style: solid; border-color: #fecaca; background: var(--danger-bg); }

.skeleton {
  height: 124px; border-radius: 14px;
  background: linear-gradient(90deg, #efeff1 25%, #f8f8f9 50%, #efeff1 75%);
  background-size: 200% 100%;
  animation: shine 1.2s linear infinite;
}
@keyframes shine { to { background-position: -200% 0; } }

/* Grille de cartes */
.grid {
  display: grid; gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
}

/* Mobile : carte horizontale compacte */
.card {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  grid-template-areas: "media body" "actions actions";
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
}
.media {
  grid-area: media; position: relative;
  width: 96px; height: 96px; margin: 12px 0 12px 12px;
  border-radius: 10px; overflow: hidden; background: #f1f1f3;
}
.mediaImg { width: 100%; height: 100%; object-fit: cover; display: block; }
.mediaEmpty { display: grid; place-items: center; width: 100%; height: 100%; color: #b4b4bb; font-size: 22px; }
.duration {
  position: absolute; right: 6px; bottom: 6px;
  padding: 1px 6px; border-radius: 5px;
  background: rgba(24, 24, 27, 0.75); color: #fff; font-size: 11px; font-weight: 500;
}

.body { grid-area: body; min-width: 0; padding: 12px 14px; }
.name {
  margin: 0; font-size: 15px; font-weight: 600; line-height: 1.3;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.price { margin-top: 2px; font-size: 15px; font-weight: 600; color: var(--accent); }
.meta  { margin-top: 3px; font-size: 13px; color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }

.actions { grid-area: actions; display: flex; border-top: 1px solid var(--line); }
.act {
  flex: 1; min-height: 46px; padding: 0 8px;
  background: none; border: none;
  font: inherit; font-size: 13px; font-weight: 500; color: var(--text); cursor: pointer;
}
.act + .act { border-left: 1px solid var(--line); }
.act:active { background: var(--bg); }
.actPrimary { color: var(--accent); font-weight: 600; }
.actMuted   { color: var(--muted); }
.actDanger  { color: var(--danger); }

/* Pastilles */
.badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 500;
}
.badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.badgeSuccess { background: var(--ok-bg);   color: var(--ok); }
.badgeWarning { background: var(--warn-bg); color: var(--warn); }
.badgeNeutral { background: #f3f4f6; color: #52525b; }

.ageTag {
  padding: 3px 8px; border-radius: 999px;
  font-size: 12px; font-weight: 500; color: var(--muted); background: var(--bg);
}

/* ===== Modale PLEIN ECRAN (largeur + hauteur) ===== */
.overlay {
  position: fixed; inset: 0; z-index: 100;
  background: var(--surface);
  animation: fade 0.15s ease-out;
}
.modal {
  display: flex; flex-direction: column;
  width: 100%; height: 100%;
  background: var(--surface);
}
@keyframes fade { from { opacity: 0; } }

.modalHeader {
  flex: none; display: flex; align-items: center; justify-content: space-between;
  padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 10px 20px;
  border-bottom: 1px solid var(--line);
}
.modalHeader h2 { margin: 0; font-size: 17px; font-weight: 600; }
.closeBtn {
  width: 44px; height: 44px; border-radius: 10px;
  background: none; border: none; color: var(--muted);
  font-size: 28px; line-height: 1; cursor: pointer;
}
.closeBtn:hover { background: var(--bg); }

.form { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.formBody {
  flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  padding: 20px;
}
.formInner {
  max-width: 680px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 16px;
}

.field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.field > span { font-size: 13px; font-weight: 500; }
.field input, .field textarea, .field select {
  width: 100%; min-height: 44px; padding: 10px 12px;
  border: 1px solid var(--line-strong); border-radius: 10px;
  font: inherit; font-size: 16px; /* 16px : evite le zoom auto sur iPhone */
  color: var(--text); background: var(--surface);
  outline: none; transition: border-color 0.12s, box-shadow 0.12s;
}
.field input:focus, .field textarea:focus, .field select:focus {
  border-color: var(--accent); box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.14);
}
.field textarea { resize: vertical; }

.row { display: grid; grid-template-columns: 1fr; gap: 16px; }
.hint { font-size: 12px; color: var(--muted); }

.checkbox { display: flex; align-items: center; gap: 10px; min-height: 44px; font-size: 14px; cursor: pointer; }
.checkbox input { width: 20px; height: 20px; accent-color: var(--accent); flex: none; }

.errors {
  display: flex; flex-direction: column; gap: 4px;
  padding: 10px 14px; border-radius: 10px;
  background: var(--danger-bg); border: 1px solid #fecaca;
  font-size: 13px; color: #991b1b;
}

/* Pied fixe, toujours visible (erreurs + boutons) */
.modalFooter {
  flex: none;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom, 0px));
  background: var(--surface); border-top: 1px solid var(--line);
}
.footerInner {
  max-width: 680px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 10px;
}
.footerBtns { display: grid; grid-template-columns: 1fr 2fr; gap: 8px; }

/* Tablette / desktop */
@media (min-width: 520px) {
  .row { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 640px) {
  .skeleton { height: 240px; }

  .card { display: flex; flex-direction: column; }
  .media {
    width: auto; height: auto; aspect-ratio: 4 / 3;
    margin: 0; border-radius: 0;
  }
  .body { flex: 1; padding: 14px 16px; }
  .act { min-height: 44px; }
}

@media (min-width: 700px) {
  .formBody { padding: 32px 20px; }
  .footerBtns { display: flex; justify-content: flex-end; }
}

@media (min-width: 900px) {
  .toolbar { margin-bottom: 20px; }
  .fab {
    position: static; height: 42px; border-radius: 10px;
    padding: 0 18px; box-shadow: none;
  }
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\VideoManager.module.css') -Content $managerCSS
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\ProductManager.module.css') -Content $managerCSS

# ===============================================================
# components/ProductManager.jsx
# ===============================================================
$productManagerJSX = @'
import { useEffect, useState } from 'react'
import { useAdminProducts } from '../hooks/useAdmin'
import { adminService } from '../services/adminService'
import FilePicker from './FilePicker'
import styles from './ProductManager.module.css'

const EMPTY = {
  nom: '', description_courte: '', description_detaillee: '',
  prix_vente: '', prix_revient: '', real_price: '', promo_price: '',
  stock: '0', image_principale: '', categorie_id: '',
  tags: '', is_digital: false, is_unlock_product: false, featured: false,
}

const fmt = (n) => Number(n || 0).toLocaleString('fr-FR')

function Badge({ status }) {
  const cls = status === 'actif' ? styles.badgeSuccess : styles.badgeNeutral
  return <span className={`${styles.badge} ${cls}`}>{status === 'actif' ? 'Actif' : 'Inactif'}</span>
}

function ProductForm({ initial, onClose, onSaved }) {
  const isEdit = !!initial?.id
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
    description_courte: initial?.description_courte ?? '',
    description_detaillee: initial?.description_detaillee ?? '',
    real_price: initial?.real_price != null ? String(initial.real_price) : '',
    promo_price: initial?.promo_price != null ? String(initial.promo_price) : '',
    categorie_id: initial?.categorie_id ?? '',
    image_principale: initial?.image_principale ?? '',
    tags: Array.isArray(initial?.tags) ? initial.tags.join(', ') : (initial?.tags || ''),
  }))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState([])
  const [uploadingImage, setUploadingImage] = useState(false)

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  // Plein ecran : bloque le scroll de la page + fermeture avec Echap
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const handleImageUpload = async (file) => {
    const { data, error } = await adminService.uploadFile(file, { preset: 'image', category: 'products' })
    if (error) throw new Error(error)
    setForm(prev => ({ ...prev, image_principale: data.publicUrl }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true); setErrors([])

    const payload = {
      nom: form.nom,
      description_courte: form.description_courte,
      description_detaillee: form.description_detaillee,
      prix_vente: Number(form.prix_vente) || 0,
      prix_revient: Number(form.prix_revient) || 0,
      real_price: form.real_price ? Number(form.real_price) : null,
      promo_price: form.promo_price ? Number(form.promo_price) : null,
      stock: Number(form.stock) || 0,
      image_principale: form.image_principale,
      categorie_id: form.categorie_id || null,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      is_digital: form.is_digital,
      is_unlock_product: form.is_unlock_product,
      featured: form.featured,
    }

    const { data, error } = isEdit
      ? await adminService.updateProduct(initial.id, payload)
      : await adminService.createProduct(payload)

    setSaving(false)
    if (error) return setErrors([error.message])
    if (data?.success) { onSaved(); onClose() }
    else if (data?.errors) setErrors(data.errors)
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.modal}>
        <header className={styles.modalHeader}>
          <h2>{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Fermer">&times;</button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formBody}>
            <div className={styles.formInner}>
              <label className={styles.field}>
                <span>Nom</span>
                <input value={form.nom} onChange={e => set('nom', e.target.value)} required />
              </label>

              <div className={styles.field}>
                <span>Image principale</span>
                <FilePicker
                  kind="image"
                  accept="image/jpeg,image/png,image/webp"
                  value={form.image_principale}
                  onFile={handleImageUpload}
                  onBusy={setUploadingImage}
                />
              </div>

              <div className={styles.row}>
                <label className={styles.field}>
                  <span>Prix de vente (FCFA)</span>
                  <input type="number" inputMode="numeric" min="0" step="1" value={form.prix_vente}
                         onChange={e => set('prix_vente', e.target.value)} required />
                </label>
                <label className={styles.field}>
                  <span>Prix de revient (FCFA)</span>
                  <input type="number" inputMode="numeric" min="0" step="1" value={form.prix_revient}
                         onChange={e => set('prix_revient', e.target.value)} required />
                </label>
              </div>

              <div className={styles.row}>
                <label className={styles.field}>
                  <span>Prix barr&eacute;</span>
                  <input type="number" inputMode="numeric" min="0" step="1" value={form.real_price}
                         onChange={e => set('real_price', e.target.value)} placeholder="optionnel" />
                </label>
                <label className={styles.field}>
                  <span>Prix promo</span>
                  <input type="number" inputMode="numeric" min="0" step="1" value={form.promo_price}
                         onChange={e => set('promo_price', e.target.value)} placeholder="optionnel" />
                </label>
              </div>
              <small className={styles.hint}>Si prix barr&eacute; et prix promo sont renseign&eacute;s, le prix de vente devient le prix promo.</small>

              <label className={styles.field}>
                <span>Stock</span>
                <input type="number" inputMode="numeric" min="0" step="1" value={form.stock}
                       onChange={e => set('stock', e.target.value)} />
              </label>

              <label className={styles.field}>
                <span>Description courte</span>
                <textarea value={form.description_courte} onChange={e => set('description_courte', e.target.value)} rows={2} />
              </label>

              <label className={styles.field}>
                <span>Description d&eacute;taill&eacute;e</span>
                <textarea value={form.description_detaillee} onChange={e => set('description_detaillee', e.target.value)} rows={4} />
              </label>

              <label className={styles.field}>
                <span>Tags (s&eacute;par&eacute;s par une virgule)</span>
                <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="formation, business, digital" />
              </label>

              <label className={styles.field}>
                <span>ID cat&eacute;gorie (UUID)</span>
                <input value={form.categorie_id} onChange={e => set('categorie_id', e.target.value)} placeholder="optionnel" />
              </label>

              <label className={styles.checkbox}>
                <input type="checkbox" checked={form.is_digital}
                       onChange={e => set('is_digital', e.target.checked)} />
                <span>Produit digital</span>
              </label>
              <label className={styles.checkbox}>
                <input type="checkbox" checked={form.is_unlock_product}
                       onChange={e => set('is_unlock_product', e.target.checked)} />
                <span>D&eacute;bloque l'acc&egrave;s Academy (digital requis)</span>
              </label>
              <label className={styles.checkbox}>
                <input type="checkbox" checked={form.featured}
                       onChange={e => set('featured', e.target.checked)} />
                <span>Produit mis en avant</span>
              </label>
            </div>
          </div>

          <footer className={styles.modalFooter}>
            <div className={styles.footerInner}>
              {errors.length > 0 && (
                <div className={styles.errors}>
                  {errors.map((e, i) => <div key={i}>{e}</div>)}
                </div>
              )}
              <div className={styles.footerBtns}>
                <button type="button" onClick={onClose} className={styles.btnSecondary}>Annuler</button>
                <button type="submit" className={styles.btnPrimary} disabled={saving || uploadingImage}>
                  {saving ? 'Enregistrement\u2026' : uploadingImage ? 'Envoi en cours\u2026' : isEdit ? 'Enregistrer' : 'Cr\u00e9er'}
                </button>
              </div>
            </div>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default function ProductManager() {
  const { products, loading, error, reload, publish, remove } = useAdminProducts()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const openCreate = () => { setEditing(null); setOpen(true) }
  const openEdit   = (p) => { setEditing(p); setOpen(true) }
  const closeForm  = () => setOpen(false)

  const handlePublish = async (id) => {
    const { data } = await publish(id)
    if (!data?.success) alert(data?.errors?.[0] || 'Erreur')
  }

  const handleSoftDelete = async (id) => {
    if (!confirm('D\u00e9sactiver ce produit ?')) return
    await remove(id, false)
  }

  const handleHardDelete = async (id) => {
    if (!confirm('Supprimer d\u00e9finitivement ? Irr\u00e9versible.')) return
    const { data } = await remove(id, true)
    if (!data?.success) alert((data?.errors?.[0] || 'Erreur') +
      (data?.blockers ? ` (${data.blockers.join(', ')})` : ''))
  }

  return (
    <>
      <div className={styles.toolbar}>
        <button onClick={openCreate} className={`${styles.btnPrimary} ${styles.fab}`}>+ Produit</button>
      </div>

      {loading && (
        <div className={styles.grid}>
          {[0, 1, 2].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}
      {!loading && !error && products.length === 0 && (
        <div className={styles.state}>Aucun produit. Ajoutez le premier avec le bouton +.</div>
      )}

      {!loading && products.length > 0 && (
        <div className={styles.grid}>
          {products.map(p => (
            <article key={p.id} className={styles.card}>
              <div className={styles.media}>
                {p.image_principale
                  ? <img src={p.image_principale} alt="" className={styles.mediaImg} loading="lazy" />
                  : <span className={styles.mediaEmpty}>{'\u25A2'}</span>}
              </div>

              <div className={styles.body}>
                <h3 className={styles.name}>{p.nom}</h3>
                <div className={styles.price}>{fmt(p.prix_vente)} F</div>
                <div className={styles.meta}>Marge {fmt(p.marge)} F - Stock {p.stock}</div>
                <div className={styles.chips}>
                  <Badge status={p.statut} />
                  {p.is_digital && <span className={styles.ageTag}>Digital</span>}
                  {p.is_unlock_product && <span className={styles.ageTag}>Academy</span>}
                </div>
              </div>

              <div className={styles.actions}>
                <button className={styles.act} onClick={() => openEdit(p)}>Modifier</button>
                {p.statut === 'inactif' && (
                  <button className={`${styles.act} ${styles.actPrimary}`} onClick={() => handlePublish(p.id)}>Publier</button>
                )}
                {p.statut === 'actif' && (
                  <button className={`${styles.act} ${styles.actMuted}`} onClick={() => handleSoftDelete(p.id)}>D&eacute;sactiver</button>
                )}
                <button className={`${styles.act} ${styles.actDanger}`} onClick={() => handleHardDelete(p.id)}>Supprimer</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {open && (
        <ProductForm
          key={editing?.id || 'new'}
          initial={editing}
          onClose={closeForm}
          onSaved={reload}
        />
      )}
    </>
  )
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'components\ProductManager.jsx') -Content $productManagerJSX

# ===============================================================
# pages/AdminDashboard.jsx
# ===============================================================
$adminDashboardJSX = @'
import { Link } from 'react-router-dom'
import { useAdminStats } from '../hooks/useAdmin'
import styles from './AdminDashboard.module.css'

function Card({ to, label, value, sub, ratio }) {
  const content = (
    <>
      <div className={styles.cardLabel}>{label}</div>
      <div className={styles.cardValue}>{value}</div>
      {ratio != null && (
        <div className={styles.bar}><i style={{ width: `${Math.round(ratio * 100)}%` }} /></div>
      )}
      {sub && <div className={styles.cardSub}>{sub}</div>}
    </>
  )
  return to
    ? <Link to={to} className={`${styles.card} ${styles.cardLink}`}>{content}</Link>
    : <div className={styles.card}>{content}</div>
}

export default function AdminDashboard() {
  const { data: stats, loading, error } = useAdminStats()

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Accueil</h1>
        <p className={styles.subtitle}>L'&eacute;tat de la plateforme en un coup d'&oelig;il</p>
      </header>

      {loading && (
        <div className={styles.grid}>
          {[0, 1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}
      {error && <div className={styles.stateError}>{error}</div>}

      {stats && (
        <div className={styles.grid}>
          <Card to="/admin/videos" label={'Vid\u00e9os'} value={stats.videos.total}
                ratio={stats.videos.total ? stats.videos.published / stats.videos.total : 0}
                sub={`${stats.videos.published} publi\u00e9es, ${stats.videos.draft} en brouillon`} />
          <Card to="/admin/products" label="Produits" value={stats.products.total}
                ratio={stats.products.total ? stats.products.active / stats.products.total : 0}
                sub={`${stats.products.active} actifs, ${stats.products.draft} inactifs`} />
          <Card label="Utilisateurs" value={stats.users} />
          <Card label="Commandes" value={stats.orders} />
        </div>
      )}
    </div>
  )
}
'@
Write-Utf8NoBom -Path (Join-Path $AdminDir 'pages\AdminDashboard.jsx') -Content $adminDashboardJSX

Write-Host ""
Write-Host "=== Termine ===" -ForegroundColor Cyan
Write-Host "Sauvegarde : $backup"
Write-Host ""
Write-Host "Si l'upload echoue encore, l'erreur s'affiche maintenant sous le bouton." -ForegroundColor Yellow
Write-Host "Ouvre la console du navigateur (F12) pour le detail ([FilePicker])."
Write-Host ""