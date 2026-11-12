import { useState, useEffect, useRef, useId, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  X, UploadCloud, Image as ImageIcon, Link as LinkIcon, Clock, Trash2, Check,
  ChevronDown, Search, Plus, Minus, RefreshCw, AlertCircle, ArrowUpRight
} from 'lucide-react'
import { useAdminAdvertisers } from '../hooks/useAdminAds'
import { uploadVideo, uploadImage } from '../../../shared/lib/cloudflare'
import styles from './CreativeFormModal.module.css'

const EMPTY = {
  advertiser_id: '', titre: '', video_url: '', thumbnail_url: '',
  cta_url: '', cta_label: '', cta_show_after_seconds: 5, duration_seconds: 0, statut: 'active'
}

const MAX_VIDEO_MB = 500
const VIDEO_TYPES = ['video/mp4', 'video/webm']
const STATUTS = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archivée' }
]

const isMobile = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches

const formatDuration = (s) => {
  const n = Math.max(0, Number(s) || 0)
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
}

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '?'

/* ═══════════════════════════════════════════════════════════════
   SELECT PERSONNALISÉ
   Popover sur desktop, bottom sheet sur mobile. Clavier complet.
   ═══════════════════════════════════════════════════════════════ */
function CustomSelect({
  id, value, onChange, options, placeholder = 'Sélectionner…',
  disabled, loading, searchable, invalid, withAvatar
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)

  const triggerRef = useRef(null)
  const popRef = useRef(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)
  const listId = useId()

  const selected = options.find(o => o.value === value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter(o => o.label.toLowerCase().includes(q)) : options
  }, [options, query])

  const close = useCallback((refocus = true) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  const openMenu = () => {
    if (disabled || loading) return
    const r = triggerRef.current.getBoundingClientRect()
    const below = window.innerHeight - r.bottom
    const flip = below < 240 && r.top > below
    setPos({
      left: r.left,
      width: r.width,
      top: flip ? undefined : r.bottom + 6,
      bottom: flip ? window.innerHeight - r.top + 6 : undefined,
      maxH: Math.max(160, Math.min(340, (flip ? r.top : below) - 16))
    })
    setQuery('')
    setActive(Math.max(0, options.findIndex(o => o.value === value)))
    setOpen(true)
  }

  const choose = (o) => {
    onChange(o.value)
    close()
  }

  // Focus à l'ouverture
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => {
      if (searchable && !isMobile()) searchRef.current?.focus()
      else listRef.current?.focus({ preventScroll: true })
    }, 0)
    return () => clearTimeout(t)
  }, [open, searchable])

  // Fermeture : clic extérieur, scroll (desktop), Échap
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return
      close(false)
    }
    const onScroll = (e) => {
      if (isMobile() || popRef.current?.contains(e.target)) return
      close(false)
    }
    const onResize = () => { if (!isMobile()) close(false) }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation() // ne ferme pas la modale
        close()
      }
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open, close])

  // Garde l'option active visible
  useEffect(() => {
    if (!open) return
    popRef.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' })
  }, [active, open, filtered])

  const handleKey = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive(i => Math.min(filtered.length - 1, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive(i => Math.max(0, i - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (filtered[active]) choose(filtered[active])
        break
      case 'Tab':
        close(false)
        break
      default:
    }
  }

  return (
    <>
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className={styles.selectTrigger}
        data-open={open || undefined}
        data-invalid={invalid || undefined}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleKey}
      >
        {selected ? (
          <>
            {withAvatar && <span className={styles.avatar}>{initials(selected.label)}</span>}
            <span className={styles.selectValue}>{selected.label}</span>
          </>
        ) : (
          <span className={styles.selectPlaceholder}>{loading ? 'Chargement…' : placeholder}</span>
        )}
        <ChevronDown size={16} className={styles.chevron} />
      </button>

      {open && pos && createPortal(
        <>
          <div className={styles.popBackdrop} />
          <div
            ref={popRef}
            className={styles.popover}
            style={{
              '--left': `${pos.left}px`,
              '--width': `${pos.width}px`,
              '--top': pos.top !== undefined ? `${pos.top}px` : undefined,
              '--bottom': pos.bottom !== undefined ? `${pos.bottom}px` : undefined,
              '--max-h': `${pos.maxH}px`
            }}
            onKeyDown={handleKey}
          >
            <div className={styles.sheetHandle} />
            {searchable && (
              <div className={styles.popSearch}>
                <Search size={15} />
                <input
                  ref={searchRef}
                  className={styles.popSearchInput}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActive(0) }}
                  placeholder="Rechercher…"
                  aria-label="Rechercher"
                />
              </div>
            )}
            <ul id={listId} ref={listRef} role="listbox" tabIndex={-1} className={styles.options}>
              {filtered.length === 0 ? (
                <li className={styles.optionEmpty}>Aucun résultat</li>
              ) : filtered.map((o, i) => (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={o.value === value}
                  data-active={i === active || undefined}
                  className={styles.option}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(o)}
                >
                  {withAvatar && <span className={styles.avatar}>{initials(o.label)}</span>}
                  <span className={styles.optionLabel}>{o.label}</span>
                  {o.value === value && <Check size={16} className={styles.optionCheck} />}
                </li>
              ))}
            </ul>
          </div>
        </>,
        document.body
      )}
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════
   MODALE
   ═══════════════════════════════════════════════════════════════ */
export default function CreativeFormModal({ open, onClose, onSubmit, initialData, loading }) {
  const [formData, setFormData] = useState(EMPTY)
  const [error, setError] = useState(null) // { field, message }
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [durationDetected, setDurationDetected] = useState(false)
  const [dragVideo, setDragVideo] = useState(false)

  const initialRef = useRef(EMPTY)
  const videoInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const titleId = useId()

  const { advertisers, loading: loadingAdvertisers } = useAdminAdvertisers({ pageSize: 100 })

  const advertiserOptions = useMemo(
    () => (advertisers || []).map(a => ({ value: a.id, label: a.nom })),
    [advertisers]
  )

  useEffect(() => {
    if (!open) return
    const next = initialData
      ? {
          advertiser_id: initialData.advertiser_id || '',
          titre: initialData.titre || '',
          video_url: initialData.video_url || '',
          thumbnail_url: initialData.thumbnail_url || '',
          cta_url: initialData.cta_url || '',
          cta_label: initialData.cta_label || '',
          cta_show_after_seconds: initialData.cta_show_after_seconds ?? 5,
          duration_seconds: initialData.duration_seconds ?? 0,
          statut: initialData.statut || 'active'
        }
      : EMPTY
    initialRef.current = next
    setFormData(next)
    setDurationDetected(!!initialData?.duration_seconds)
    setError(null)
  }, [open, initialData])

  const busy = loading || uploadingVideo || uploadingImage
  const dirty = JSON.stringify(formData) !== JSON.stringify(initialRef.current)

  // Bloque le scroll du body + Échap pour fermer
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open, busy, onClose])

  // Scroll vers le champ en erreur
  useEffect(() => {
    if (!error?.field) return
    document.getElementById(`cf-${error.field}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [error])

  if (!open) return null

  const fail = (field, message) => setError({ field, message })
  const invalid = (field) => (error?.field === field ? true : undefined)
  const renderError = (field) =>
    error?.field === field ? (
      <p className={styles.fieldError} role="alert">
        <AlertCircle size={14} />
        {error.message}
      </p>
    ) : null

  const setField = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }))
    if (error?.field === name) setError(null)
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setField(name, type === 'number' ? (value === '' ? '' : Number(value)) : value)
  }

  const ctaMax = formData.duration_seconds > 0 ? Math.max(0, formData.duration_seconds - 1) : 3600
  const bumpCta = (delta) =>
    setFormData(prev => ({
      ...prev,
      cta_show_after_seconds: Math.min(ctaMax, Math.max(0, (Number(prev.cta_show_after_seconds) || 0) + delta))
    }))

  // ── Vidéo : validation + durée auto + upload ──
  const processVideo = async (file) => {
    if (!file) return
    if (!VIDEO_TYPES.includes(file.type)) return fail('video_url', 'Format non supporté. Utilisez un fichier MP4 ou WebM.')
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return fail('video_url', `La vidéo dépasse ${MAX_VIDEO_MB} Mo.`)
    setError(null)

    const localUrl = URL.createObjectURL(file)
    const tempVideo = document.createElement('video')
    tempVideo.preload = 'metadata'
    tempVideo.onloadedmetadata = () => {
      const dur = Math.round(tempVideo.duration)
      if (Number.isFinite(dur) && dur > 0) {
        setFormData(prev => ({ ...prev, duration_seconds: dur }))
        setDurationDetected(true)
      }
      URL.revokeObjectURL(localUrl)
    }
    tempVideo.onerror = () => URL.revokeObjectURL(localUrl)
    tempVideo.src = localUrl

    setUploadingVideo(true)
    try {
      const { url } = await uploadVideo(file, 'ads/videos')
      setFormData(prev => ({ ...prev, video_url: url }))
    } catch (err) {
      fail('video_url', err.message || 'Erreur lors de l’upload de la vidéo')
    } finally {
      setUploadingVideo(false)
      if (videoInputRef.current) videoInputRef.current.value = ''
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      if (imageInputRef.current) imageInputRef.current.value = ''
      return fail('thumbnail_url', 'Le fichier doit être une image (JPG, PNG ou WebP).')
    }
    setError(null)
    setUploadingImage(true)
    try {
      const { url } = await uploadImage(file, 'ads/thumbnails')
      setFormData(prev => ({ ...prev, thumbnail_url: url }))
    } catch (err) {
      fail('thumbnail_url', err.message || 'Erreur lors de l’upload de l’image')
    } finally {
      setUploadingImage(false)
      if (imageInputRef.current) imageInputRef.current.value = ''
    }
  }

  const handleRemoveVideo = () => {
    setFormData(prev => ({ ...prev, video_url: '', duration_seconds: 0 }))
    setDurationDetected(false)
  }
  const handleRemoveImage = () => setField('thumbnail_url', '')

  const handleSubmit = (e) => {
    e.preventDefault()
    const f = formData
    if (!f.advertiser_id) return fail('advertiser_id', 'Veuillez sélectionner un annonceur.')
    if (!f.titre.trim()) return fail('titre', 'Le titre est obligatoire.')
    if (!f.video_url) return fail('video_url', 'La vidéo est obligatoire.')
    if (!f.duration_seconds || f.duration_seconds <= 0) return fail('duration_seconds', 'Durée vidéo invalide.')
    if (!f.cta_url) return fail('cta_url', 'L’URL du bouton (CTA) est obligatoire.')
    if (!f.cta_url.match(/^(https?:\/\/|\/)/)) {
      return fail('cta_url', 'L’URL du CTA doit commencer par http://, https:// ou /.')
    }
    if ((Number(f.cta_show_after_seconds) || 0) >= f.duration_seconds) {
      return fail('cta_show_after_seconds', 'Le bouton doit apparaître avant la fin de la vidéo.')
    }

    onSubmit({
      ...f,
      cta_show_after_seconds: Number(f.cta_show_after_seconds) || 0,
      duration_seconds: Number(f.duration_seconds) || 0
    })
  }

  const ctaDelay = Number(formData.cta_show_after_seconds) || 0

  return (
    <div
      className={styles.overlay}
      onClick={(e) => { if (e.target === e.currentTarget && !busy && !dirty) onClose() }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>

          {/* ══ HEADER ══ */}
          <header className={styles.header}>
            <div>
              <h2 id={titleId} className={styles.title}>
                {initialData ? 'Modifier la création' : 'Nouvelle création publicitaire'}
              </h2>
              <p className={styles.subtitle}>La vidéo, la miniature et le bouton d’action de votre campagne.</p>
            </div>
            <button type="button" className={styles.closeBtn} onClick={onClose} disabled={busy} aria-label="Fermer">
              <X size={18} />
            </button>
          </header>

          {/* ══ BODY ══ */}
          <div className={styles.body}>

            {/* ── Colonne gauche : médias ── */}
            <div className={styles.media}>

              {/* Vidéo */}
              <div className={styles.mediaBlock}>
                <div className={styles.blockHead}>
                  <span className={styles.label}>Vidéo publicitaire<span className={styles.req}>*</span></span>
                  {formData.video_url && (
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => videoInputRef.current?.click()}
                      disabled={busy}
                    >
                      <RefreshCw size={12} /> Remplacer
                    </button>
                  )}
                </div>

                <div
                  id="cf-video_url"
                  className={styles.videoBox}
                  onDragOver={(e) => { e.preventDefault(); if (!busy) setDragVideo(true) }}
                  onDragLeave={() => setDragVideo(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragVideo(false)
                    if (!busy) processVideo(e.dataTransfer.files?.[0])
                  }}
                >
                  {formData.video_url ? (
                    <>
                      <video
                        src={formData.video_url}
                        className={styles.video}
                        controls
                        playsInline
                        preload="metadata"
                      />
                      <button
                        type="button"
                        className={styles.removeFab}
                        onClick={handleRemoveVideo}
                        disabled={busy}
                        aria-label="Supprimer la vidéo"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className={styles.dropzone}
                      data-drag={dragVideo || undefined}
                      data-invalid={invalid('video_url')}
                      onClick={() => videoInputRef.current?.click()}
                      disabled={busy}
                    >
                      <span className={styles.dzIcon}><UploadCloud size={22} /></span>
                      <span className={styles.dzTitle}>Ajouter une vidéo</span>
                      <span className={styles.dzHint}>Glissez-déposez ou parcourez · MP4, WebM · {MAX_VIDEO_MB} Mo max</span>
                    </button>
                  )}

                  {uploadingVideo && (
                    <div className={styles.boxOverlay}>
                      <span className={styles.spinner} />
                      Envoi de la vidéo…
                    </div>
                  )}
                  {dragVideo && formData.video_url && !uploadingVideo && (
                    <div className={styles.boxOverlay}>Déposer pour remplacer</div>
                  )}

                  <input
                    type="file"
                    ref={videoInputRef}
                    onChange={(e) => processVideo(e.target.files?.[0])}
                    accept="video/mp4,video/webm"
                    hidden
                  />
                </div>
                {renderError('video_url')}
              </div>

              {/* Miniature */}
              <div className={styles.mediaBlock}>
                <div className={styles.thumbCard} data-invalid={invalid('thumbnail_url')} id="cf-thumbnail_url">
                  <div className={styles.thumbPreview}>
                    {formData.thumbnail_url ? (
                      <img src={formData.thumbnail_url} alt="Miniature" />
                    ) : (
                      <ImageIcon size={20} />
                    )}
                    {uploadingImage && (
                      <div className={styles.boxOverlay}><span className={styles.spinner} /></div>
                    )}
                  </div>
                  <div className={styles.thumbInfo}>
                    <span className={styles.thumbTitle}>Miniature</span>
                    <span className={styles.thumbHint}>Optionnelle · JPG, PNG, WebP</span>
                  </div>
                  <div className={styles.thumbActions}>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => imageInputRef.current?.click()}
                      disabled={busy}
                    >
                      {formData.thumbnail_url ? 'Remplacer' : 'Ajouter'}
                    </button>
                    {formData.thumbnail_url && (
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={handleRemoveImage}
                        disabled={busy}
                        aria-label="Supprimer la miniature"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" hidden />
                </div>
                {renderError('thumbnail_url')}
              </div>

              {/* Durée */}
              <div className={styles.mediaBlock}>
                <div className={styles.durationCard}>
                  <label htmlFor="cf-duration_seconds" className={styles.durationLabel}>
                    <Clock size={15} />
                    Durée
                    {durationDetected && <span className={styles.autoBadge}>AUTO</span>}
                  </label>
                  <div className={styles.durationRight}>
                    <span className={styles.durationFmt}>{formatDuration(formData.duration_seconds)}</span>
                    <input
                      id="cf-duration_seconds"
                      type="number"
                      inputMode="numeric"
                      name="duration_seconds"
                      value={formData.duration_seconds}
                      onChange={handleChange}
                      min="1"
                      disabled={busy}
                      className={styles.durationInput}
                      data-invalid={invalid('duration_seconds')}
                    />
                    <span className={styles.durationUnit}>s</span>
                  </div>
                </div>
                {renderError('duration_seconds')}
              </div>
            </div>

            {/* ── Colonne droite : champs ── */}
            <div className={styles.fields}>

              <section className={styles.section}>
                <div className={styles.sectionHead}>
                  <h3 className={styles.sectionTitle}>Informations</h3>
                  <p className={styles.sectionDesc}>À qui appartient cette publicité et comment l’identifier.</p>
                </div>

                <div className={styles.fieldGroup}>
                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="cf-advertiser_id">
                      Annonceur<span className={styles.req}>*</span>
                    </label>
                    <CustomSelect
                      id="cf-advertiser_id"
                      value={formData.advertiser_id}
                      onChange={(v) => setField('advertiser_id', v)}
                      options={advertiserOptions}
                      placeholder="Sélectionnez un annonceur"
                      loading={loadingAdvertisers}
                      disabled={busy}
                      searchable={advertiserOptions.length > 6}
                      invalid={invalid('advertiser_id')}
                      withAvatar
                    />
                    {renderError('advertiser_id')}
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="cf-titre">
                      Titre de la publicité<span className={styles.req}>*</span>
                    </label>
                    <input
                      id="cf-titre"
                      className={styles.input}
                      type="text"
                      name="titre"
                      value={formData.titre}
                      onChange={handleChange}
                      placeholder="Ex : Promo d’été – Nike"
                      disabled={busy}
                      data-invalid={invalid('titre')}
                      autoComplete="off"
                    />
                    {renderError('titre')}
                  </div>

                  <div className={styles.field}>
                    <span className={styles.label} id="cf-statut-label">Statut</span>
                    <div
                      className={styles.segmented}
                      role="radiogroup"
                      aria-labelledby="cf-statut-label"
                      data-value={formData.statut}
                    >
                      <span className={styles.segThumb} aria-hidden="true" />
                      {STATUTS.map(s => (
                        <button
                          key={s.value}
                          type="button"
                          role="radio"
                          aria-checked={formData.statut === s.value}
                          className={styles.segBtn}
                          onClick={() => setField('statut', s.value)}
                          disabled={busy}
                        >
                          <span className={styles.dot} data-tone={s.value} />
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <div className={styles.sectionHead}>
                  <h3 className={styles.sectionTitle}>Bouton d’action</h3>
                  <p className={styles.sectionDesc}>Affiché par-dessus la vidéo pour inciter au clic.</p>
                </div>

                <div className={styles.fieldGroup}>
                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="cf-cta_url">
                      URL de destination<span className={styles.req}>*</span>
                    </label>
                    <div className={styles.inputWrap}>
                      <LinkIcon size={16} className={styles.inputIcon} />
                      <input
                        id="cf-cta_url"
                        className={styles.input}
                        type="text"
                        inputMode="url"
                        name="cta_url"
                        value={formData.cta_url}
                        onChange={handleChange}
                        placeholder="https://votre-site.com/promo"
                        disabled={busy}
                        data-invalid={invalid('cta_url')}
                        autoComplete="off"
                        autoCapitalize="off"
                        spellCheck={false}
                      />
                    </div>
                    {renderError('cta_url')}
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="cf-cta_label">Texte du bouton</label>
                    <input
                      id="cf-cta_label"
                      className={styles.input}
                      type="text"
                      name="cta_label"
                      value={formData.cta_label}
                      onChange={handleChange}
                      placeholder="En savoir plus"
                      disabled={busy}
                      maxLength={40}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="cf-cta_show_after_seconds">
                      Apparaît après (secondes)
                    </label>
                    <div className={styles.stepper} data-invalid={invalid('cta_show_after_seconds')}>
                      <button
                        type="button"
                        className={styles.stepBtn}
                        onClick={() => bumpCta(-1)}
                        disabled={busy || ctaDelay <= 0}
                        aria-label="Diminuer"
                      >
                        <Minus size={16} />
                      </button>
                      <input
                        id="cf-cta_show_after_seconds"
                        className={styles.stepInput}
                        type="number"
                        inputMode="numeric"
                        name="cta_show_after_seconds"
                        value={formData.cta_show_after_seconds}
                        onChange={handleChange}
                        min="0"
                        disabled={busy}
                      />
                      <button
                        type="button"
                        className={styles.stepBtn}
                        onClick={() => bumpCta(1)}
                        disabled={busy || ctaDelay >= ctaMax}
                        aria-label="Augmenter"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    {renderError('cta_show_after_seconds')}
                  </div>

                  <div className={styles.ctaPreview} aria-hidden="true">
                    <span className={styles.ctaPill}>
                      <span>{formData.cta_label.trim() || 'En savoir plus'}</span>
                      <ArrowUpRight size={15} />
                    </span>
                    <span className={styles.ctaMeta}>
                      Aperçu<br />visible dès {formatDuration(ctaDelay)}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* ══ FOOTER ══ */}
          <footer className={styles.footer}>
            <span className={styles.footerNote}>
              <span className={styles.req}>*</span> Champs obligatoires
            </span>
            <div className={styles.footerActions}>
              <button type="button" className={styles.btnCancel} onClick={onClose} disabled={busy}>
                Annuler
              </button>
              <button type="submit" className={styles.btnSubmit} disabled={busy}>
                {loading && <span className={`${styles.spinner} ${styles.spinnerLight}`} />}
                {loading ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  )
}