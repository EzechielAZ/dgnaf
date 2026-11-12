import { useState, useEffect, useRef } from 'react'
import { X, Video, Image as ImageIcon, Link as LinkIcon, UploadCloud, Save, PlaySquare } from 'lucide-react'
import { useAdminAdvertisers } from '../hooks/useAdminAds'
import { uploadVideo, uploadImage } from '../../../shared/lib/cloudflare'
import styles from './CreativeFormModal.module.css'

export default function CreativeFormModal({ open, onClose, onSubmit, initialData, loading }) {
  const [formData, setFormData] = useState({
    advertiser_id: '', titre: '', video_url: '', thumbnail_url: '', 
    cta_url: '', cta_label: '', cta_show_after_seconds: 5, duration_seconds: 15, statut: 'active'
  })
  const [error, setError] = useState('')
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  
  const videoInputRef = useRef(null)
  const imageInputRef = useRef(null)

  // On charge la liste des annonceurs pour le select
  const { advertisers, loading: loadingAdvertisers } = useAdminAdvertisers({ pageSize: 100 })

  useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({
          advertiser_id: initialData.advertiser_id || '',
          titre: initialData.titre || '',
          video_url: initialData.video_url || '',
          thumbnail_url: initialData.thumbnail_url || '',
          cta_url: initialData.cta_url || '',
          cta_label: initialData.cta_label || '',
          cta_show_after_seconds: initialData.cta_show_after_seconds ?? 5,
          duration_seconds: initialData.duration_seconds ?? 15,
          statut: initialData.statut || 'active'
        })
      } else {
        setFormData({
          advertiser_id: '', titre: '', video_url: '', thumbnail_url: '', 
          cta_url: '', cta_label: '', cta_show_after_seconds: 5, duration_seconds: 15, statut: 'active'
        })
      }
      setError('')
    }
  }, [open, initialData])

  if (!open) return null

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value 
    }))
    if (error) setError('')
  }

  // ── Upload Vidéo ──
  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingVideo(true)
    try {
      // ✅ CORRIGÉ : Ajout du préfixe "public/" pour respecter la règle de l'Edge Function
      const { url } = await uploadVideo(file, 'public/ads/videos')
      setFormData(prev => ({ ...prev, video_url: url }))
    } catch (err) {
      setError(err.message || 'Erreur lors de l’upload de la vidéo')
    } finally {
      setUploadingVideo(false)
      if (videoInputRef.current) videoInputRef.current.value = ''
    }
  }

  // ── Upload Miniature ──
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      // ✅ CORRIGÉ : Ajout du préfixe "public/" pour respecter la règle de l'Edge Function
      const { url } = await uploadImage(file, 'public/ads/thumbnails')
      setFormData(prev => ({ ...prev, thumbnail_url: url }))
    } catch (err) {
      setError(err.message || 'Erreur lors de l’upload de l’image')
    } finally {
      setUploadingImage(false)
      if (imageInputRef.current) imageInputRef.current.value = ''
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.advertiser_id) return setError('Veuillez sélectionner un annonceur.')
    if (!formData.titre.trim()) return setError('Le titre est obligatoire.')
    if (!formData.video_url) return setError('La vidéo est obligatoire.')
    if (!formData.cta_url) return setError('L’URL du bouton (CTA) est obligatoire.')
    
    // Validation basique de l'URL CTA
    if (!formData.cta_url.match(/^(https?:\/\/|\/)/)) {
      return setError('L’URL du CTA doit commencer par http://, https:// ou /.')
    }

    onSubmit({
      ...formData,
      cta_show_after_seconds: Number(formData.cta_show_after_seconds) || 0,
      duration_seconds: Number(formData.duration_seconds) || 0
    })
  }

  const busy = loading || uploadingVideo || uploadingImage

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} role="dialog">
        
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <div className={styles.iconWrap}>
              <PlaySquare size={20} className={styles.icon} />
            </div>
            <div>
              <h2 className={styles.title}>{initialData ? 'Modifier la création' : 'Nouvelle création publicitaire'}</h2>
              <p className={styles.subtitle}>La vidéo et les éléments visuels de votre campagne.</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={busy}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          
          <div className={styles.field}>
            <label>Annonceur <span className={styles.req}>*</span></label>
            <select 
              name="advertiser_id" 
              value={formData.advertiser_id} 
              onChange={handleChange}
              disabled={loadingAdvertisers || busy}
              className={error && !formData.advertiser_id ? styles.inputError : ''}
            >
              <option value="">Sélectionnez un annonceur...</option>
              {advertisers.map(adv => (
                <option key={adv.id} value={adv.id}>{adv.nom}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label>Titre de la publicité <span className={styles.req}>*</span></label>
            <input
              type="text"
              name="titre"
              value={formData.titre}
              onChange={handleChange}
              placeholder="Ex: Promo d'été - Nike"
              disabled={busy}
            />
          </div>

          <div className={styles.row}>
            {/* Upload Vidéo */}
            <div className={styles.field}>
              <label>Vidéo publicitaire <span className={styles.req}>*</span></label>
              <div className={styles.uploadBox}>
                {formData.video_url ? (
                  <div className={styles.previewBox}>
                    <Video size={18} className={styles.previewIcon} />
                    <span className={styles.previewUrl}>{formData.video_url.split('/').pop()}</span>
                    <button type="button" onClick={() => setFormData(p => ({...p, video_url: ''}))} className={styles.btnRemove}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button type="button" className={styles.btnUpload} onClick={() => videoInputRef.current?.click()} disabled={busy}>
                    {uploadingVideo ? <span className={styles.spinner} /> : <UploadCloud size={18} />}
                    {uploadingVideo ? 'Upload en cours...' : 'Uploader la vidéo (MP4)'}
                  </button>
                )}
                <input type="file" ref={videoInputRef} onChange={handleVideoUpload} accept="video/mp4,video/webm" hidden />
              </div>
            </div>

            {/* Upload Miniature */}
            <div className={styles.field}>
              <label>Miniature (Image)</label>
              <div className={styles.uploadBox}>
                {formData.thumbnail_url ? (
                  <div className={styles.previewBox}>
                    <img src={formData.thumbnail_url} alt="Miniature" className={styles.previewImg} />
                    <button type="button" onClick={() => setFormData(p => ({...p, thumbnail_url: ''}))} className={styles.btnRemove}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button type="button" className={styles.btnUpload} onClick={() => imageInputRef.current?.click()} disabled={busy}>
                    {uploadingImage ? <span className={styles.spinner} /> : <ImageIcon size={18} />}
                    {uploadingImage ? 'Upload...' : 'Uploader une image'}
                  </button>
                )}
                <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" hidden />
              </div>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Durée de la vidéo (secondes) <span className={styles.req}>*</span></label>
              <input
                type="number" name="duration_seconds"
                value={formData.duration_seconds} onChange={handleChange}
                min="1" disabled={busy}
              />
            </div>
            
            <div className={styles.field}>
              <label>Statut</label>
              <select name="statut" value={formData.statut} onChange={handleChange} disabled={busy}>
                <option value="active">Active</option>
                <option value="archived">Archivée</option>
              </select>
            </div>
          </div>

          <div className={styles.divider}>Bouton d'appel à l'action (CTA)</div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>URL de destination <span className={styles.req}>*</span></label>
              <div className={styles.inputWithIcon}>
                <LinkIcon size={16} className={styles.inputIcon} />
                <input
                  type="text" name="cta_url"
                  value={formData.cta_url} onChange={handleChange}
                  placeholder="https://votre-site.com/promo"
                  disabled={busy}
                />
              </div>
            </div>
            
            <div className={styles.field}>
              <label>Texte du bouton</label>
              <input
                type="text" name="cta_label"
                value={formData.cta_label} onChange={handleChange}
                placeholder="En savoir plus"
                disabled={busy}
              />
            </div>
          </div>

          <div className={styles.field} style={{ maxWidth: '50%' }}>
            <label>Apparaître après (secondes)</label>
            <input
              type="number" name="cta_show_after_seconds"
              value={formData.cta_show_after_seconds} onChange={handleChange}
              min="0" disabled={busy}
            />
            <span className={styles.hint}>Temps avant que le bouton ne s'affiche sur la vidéo.</span>
          </div>

          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.footer}>
            <button type="button" className={styles.btnCancel} onClick={onClose} disabled={busy}>Annuler</button>
            <button type="submit" className={styles.btnSubmit} disabled={busy}>
              {loading ? <span className={styles.spinner} /> : <Save size={16} />}
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}