import { useState, useMemo } from 'react'
import { toast } from 'sonner'
import {
  Infinity as IconInfinity,
  CalendarClock,
  Package,
  Megaphone,
  CalendarX2,
  Info,
} from 'lucide-react'
import Modal from './Modal'
import FilePicker from './FilePicker'
import FormSelect from './FormSelect'
import { Section, FormField, FormInput, FormTextarea, FormToggle, FormRow } from './FormFields'
import { adminService } from '../services/adminService'
import styles from './VideoEditor.module.css'

const TYPE_OPTIONS = [
  {
    value: 'permanente',
    label: 'Permanente',
    description: 'Visible en continu, sans expiration.',
    icon: IconInfinity,
  },
  {
    value: 'hebdomadaire',
    label: 'Hebdomadaire',
    description: 'Expire automatiquement 7 jours après publication.',
    icon: CalendarClock,
  },
  {
    value: 'presentation_produit',
    label: 'Présentation produit',
    description: 'Vidéo liée à une fiche produit.',
    icon: Package,
  },
  {
    value: 'marketing_affilie',
    label: 'Marketing affilié',
    description: 'Contenu promotionnel pour les affiliés.',
    icon: Megaphone,
  },
]

const MODULE_OPTIONS = [
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'fondation', label: 'Fondation' },
]

const EMPTY = {
  titre: '', description: '', url: '', thumbnail_url: '',
  duration_seconds: '', type: 'permanente', module: 'ecommerce',
  produit_id: '', restricted: false,
}

const extractDuration = (file) => new Promise(resolve => {
  const v = document.createElement('video')
  const url = URL.createObjectURL(file)
  const finish = (val) => { URL.revokeObjectURL(url); resolve(val) }
  const timer = setTimeout(() => finish(null), 8000)
  v.preload = 'metadata'
  v.onloadedmetadata = () => { clearTimeout(timer); finish(Number.isFinite(v.duration) ? Math.round(v.duration) : null) }
  v.onerror = () => { clearTimeout(timer); finish(null) }
  v.src = url
})

function computeExpiration(type, initialDate) {
  if (type === 'permanente') return { label: 'Jamais (vidéo permanente)', value: null }
  if (type === 'hebdomadaire') {
    const base = initialDate ? new Date(initialDate) : new Date()
    const expires = new Date(base.getTime() + 7 * 24 * 60 * 60 * 1000)
    const formatted = expires.toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
    return { label: `Expire le ${formatted}`, value: expires.toISOString() }
  }
  return { label: 'Pas d’expiration pour ce type', value: null }
}

function TypeCards({ value, onChange }) {
  return (
    <div className={styles.typeGrid}>
      {TYPE_OPTIONS.map(opt => {
        const Icon = opt.icon
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`${styles.typeCard} ${active ? styles.typeCardActive : ''}`}
            aria-pressed={active}
          >
            <span className={styles.typeCardIcon}>
              <Icon size={18} strokeWidth={1.8} />
            </span>
            <span className={styles.typeCardBody}>
              <span className={styles.typeCardLabel}>{opt.label}</span>
              <span className={styles.typeCardDesc}>{opt.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default function VideoEditor({ initial, onClose, onSaved }) {
  const isEdit = !!initial?.id
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
    description: initial?.description ?? '',
    produit_id: initial?.produit_id ?? '',
    duration_seconds: initial?.duration_seconds != null ? String(initial.duration_seconds) : '',
  }))
  const [saving, setSaving] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadingThumb, setUploadingThumb] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const expiration = useMemo(
    () => computeExpiration(form.type, initial?.date_publication || null),
    [form.type, initial?.date_publication]
  )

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

  const validate = () => {
    const e = {}
    if (!form.titre.trim()) e.titre = 'Titre requis'
    if (!form.url) e.url = 'Fichier vidéo requis'
    if (!form.thumbnail_url) e.thumbnail_url = 'Miniature requise'
    if (form.type === 'presentation_produit' && !form.produit_id) e.produit_id = 'ID produit requis'
    setFieldErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!validate()) return
    setSaving(true)

    const payload = {
      ...form,
      duration_seconds: form.duration_seconds ? Number(form.duration_seconds) : null,
      produit_id: form.produit_id || null,
    }

    const { data, error } = isEdit
      ? await adminService.updateVideo(initial.id, payload)
      : await adminService.createVideo(payload)

    setSaving(false)
    if (error) { toast.error(error.message); return }
    if (data?.success) {
      toast.success(isEdit ? 'Vidéo mise à jour' : 'Vidéo créée')
      onSaved(); onClose()
    } else if (data?.errors) {
      data.errors.forEach(msg => toast.error(msg))
    }
  }

  const uploading = uploadingVideo || uploadingThumb
  const canSubmit = !saving && !uploading

  const footer = (
    <>
      <button type="button" className={styles.btnSecondary} onClick={onClose} disabled={saving}>
        Annuler
      </button>
      <button type="button" className={styles.btnPrimary} onClick={handleSubmit} disabled={!canSubmit}>
        {saving
          ? <><span className={styles.spinner} /> Enregistrement…</>
          : isEdit ? 'Enregistrer les modifications' : 'Créer la vidéo'}
      </button>
    </>
  )

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? 'Modifier la vidéo' : 'Nouvelle vidéo'}
      subtitle={isEdit ? 'Mettez à jour les informations ci-dessous.' : 'Renseignez les informations de la nouvelle vidéo.'}
      footer={footer}
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <Section title="Informations">
          <FormField label="Titre" error={fieldErrors.titre}>
            <FormInput
              value={form.titre}
              onChange={e => set('titre', e.target.value)}
              placeholder="Ex. Présentation de la plateforme"
              error={!!fieldErrors.titre}
              autoFocus
            />
          </FormField>

          <FormField label="Description">
            <FormTextarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Description détaillée visible sous la vidéo. Utilisez plusieurs phrases pour contextualiser le contenu."
              rows={6}
            />
          </FormField>
        </Section>

        <Section title="Type de vidéo">
          <TypeCards value={form.type} onChange={v => set('type', v)} />

          <FormRow>
            <FormField label="Module">
              <FormSelect
                value={form.module}
                onChange={v => set('module', v)}
                options={MODULE_OPTIONS}
              />
            </FormField>

            <FormField label="Expiration">
              <div className={styles.expirationField}>
                <span className={styles.expirationIcon}>
                  {form.type === 'permanente' ? <IconInfinity size={16} strokeWidth={1.8} /> : <CalendarClock size={16} strokeWidth={1.8} />}
                </span>
                <span className={styles.expirationText}>{expiration.label}</span>
              </div>
            </FormField>
          </FormRow>

          {(form.type === 'hebdomadaire' || form.type === 'permanente') && (
            <div className={styles.infoBox}>
              <Info size={16} strokeWidth={2} />
              <span>
                {form.type === 'hebdomadaire'
                  ? 'La date d’expiration est calculée automatiquement (publication + 7 jours) par le serveur.'
                  : 'Une vidéo permanente n’expire jamais. Aucune date à saisir.'}
              </span>
            </div>
          )}

          {form.type === 'presentation_produit' && (
            <FormField label="ID produit" hint="Copiez l’UUID depuis la page Produits." error={fieldErrors.produit_id}>
              <FormInput
                value={form.produit_id}
                onChange={e => set('produit_id', e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                error={!!fieldErrors.produit_id}
              />
            </FormField>
          )}
        </Section>

        <Section title="Média">
          <FormField label="Fichier vidéo" error={fieldErrors.url}>
            <FilePicker
              kind="video"
              accept="video/mp4,video/webm,video/quicktime"
              value={form.url}
              onFile={handleVideoUpload}
              onBusy={setUploadingVideo}
              hint={form.duration_seconds ? `Durée détectée : ${form.duration_seconds} s` : null}
            />
          </FormField>

          <FormField label="Miniature" error={fieldErrors.thumbnail_url}>
            <FilePicker
              kind="image"
              accept="image/jpeg,image/png,image/webp"
              value={form.thumbnail_url}
              onFile={handleThumbUpload}
              onBusy={setUploadingThumb}
            />
          </FormField>
        </Section>

        <Section title="Options">
          <FormToggle
            checked={form.restricted}
            onChange={v => set('restricted', v)}
            label="Réservé aux 18 ans et plus"
            description="Les utilisateurs de moins de 18 ans ne pourront pas voir cette vidéo."
          />
        </Section>
      </form>
    </Modal>
  )
}