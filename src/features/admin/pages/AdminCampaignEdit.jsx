import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ChevronLeft, Save, Target, Settings, Activity, Clock, ShieldAlert, Lock, Check, AlertCircle
} from 'lucide-react'
import { supabase } from '../../../shared/lib/supabase'
import { useAdminAdvertisers, useAdminCreatives } from '../hooks/useAdminAds'
import CustomSelect from '../components/CustomSelect'
import styles from './AdminCampaignEdit.module.css'

const VIDEO_TYPES = ['permanente', 'hebdomadaire', 'presentation_produit', 'marketing_affilie']
const MODULES = ['fondation', 'ecommerce']
const ROLES = ['user', 'ambassadeur', 'admin']

const SELECTION_MODES = [
  { value: 'pick_recent', label: 'Vidéos récentes' },
  { value: 'pick_random', label: 'Aléatoire' },
  { value: 'first_come', label: 'Premier arrivé, premier servi' },
]

const PLACEMENT_MODES = [
  { value: 'start', label: 'Au début' },
  { value: 'early', label: 'Tôt', hint: '25 %' },
  { value: 'middle', label: 'Au milieu', hint: '50 %' },
  { value: 'late', label: 'Tard', hint: '75 %' },
  { value: 'end', label: 'À la fin' },
  { value: 'custom_percent', label: 'Pourcentage personnalisé' },
  { value: 'custom_seconds', label: 'Secondes personnalisées' },
  { value: 'random', label: 'Aléatoire' },
]

const CAP_WINDOWS = [
  { value: 'lifetime', label: 'Toute la durée' },
  { value: 'day', label: 'Par jour' },
  { value: 'week', label: 'Par semaine' },
]

const humanize = (s) => {
  const t = s.replace(/_/g, ' ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/* ── Petits composants de formulaire ───────────────────────── */
function ChipGroup({ id, labelledBy, options, selected, onToggle, invalid }) {
  return (
    <div id={id} className={styles.chips} role="group" aria-labelledby={labelledBy} data-invalid={invalid || undefined}>
      {options.map(o => {
        const on = selected.includes(o)
        return (
          <button
            key={o}
            type="button"
            role="checkbox"
            aria-checked={on}
            className={styles.chip}
            onClick={() => onToggle(o)}
          >
            {on && <Check size={14} />}
            {humanize(o)}
          </button>
        )
      })}
    </div>
  )
}

function Segmented({ labelledBy, options, value, onChange }) {
  const index = Math.max(0, options.findIndex(o => o.value === value))
  return (
    <div
      className={styles.segmented}
      role="radiogroup"
      aria-labelledby={labelledBy}
      style={{ '--count': options.length, '--index': index }}
    >
      <span className={styles.segThumb} aria-hidden="true" />
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={styles.segBtn}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function AdminCampaignEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null) // { field: string | null, message }

  // Données pour les selects
  const { advertisers } = useAdminAdvertisers({ pageSize: 100 })
  const { creatives } = useAdminCreatives({ pageSize: 100 })

  // État du formulaire
  const [formData, setFormData] = useState({
    nom: '', description: '', advertiser_id: '', creative_id: '',
    starts_at: new Date().toISOString().slice(0, 16), ends_at: '',
    target_video_types: [], target_modules: [], target_user_roles: [],
    target_video_ids: [], exclude_video_ids: [],
    video_selection_mode: 'pick_recent', placement_mode: 'middle', placement_value: '',
    random_min_percent: 20, random_max_percent: 80,
    max_videos: 0, max_views_per_user_total: '', max_views_per_user_per_video: '',
    min_hours_between_views: '', view_cap_window: 'lifetime',
    max_impressions_total: '',
    skippable: true, skip_after_seconds: 5, priority: 0
  })

  // ── Annonceur déduit de la création sélectionnée ──
  const selectedCreative = useMemo(
    () => creatives.find(c => c.id === formData.creative_id) || null,
    [creatives, formData.creative_id]
  )

  // Synchronise l'annonceur quand la création change (sauf en édition initiale)
  useEffect(() => {
    if (!selectedCreative) return
    // Si l'annonceur est différent, on le met à jour automatiquement
    if (formData.advertiser_id !== selectedCreative.advertiser_id) {
      setFormData(prev => ({ ...prev, advertiser_id: selectedCreative.advertiser_id }))
    }
  }, [selectedCreative])

  // Charger la campagne si on est en mode édition
  useEffect(() => {
    if (!isEditing) return
    const fetchCampaign = async () => {
      const { data, error } = await supabase.rpc('admin_get_campaign', { p_id: id })

      if (error || !data?.success) {
        console.error('Erreur chargement campagne:', error, data)
        toast.error(error?.message || data?.errors?.[0] || "Impossible de charger la campagne")
        navigate('/admin/ads/campaigns')
        return
      }

      const c = data.campaign
      setFormData({
        ...c,
        starts_at: c.starts_at ? new Date(c.starts_at).toISOString().slice(0, 16) : '',
        ends_at: c.ends_at ? new Date(c.ends_at).toISOString().slice(0, 16) : '',
        target_video_types: c.target_video_types || [],
        target_modules: c.target_modules || [],
        target_user_roles: c.target_user_roles || [],
        target_video_ids: c.target_video_ids || [],
        exclude_video_ids: c.exclude_video_ids || [],
        max_views_per_user_total: c.max_views_per_user_total ?? '',
        max_views_per_user_per_video: c.max_views_per_user_per_video ?? '',
        min_hours_between_views: c.min_hours_between_views ?? '',
        max_impressions_total: c.max_impressions_total ?? '',
        placement_value: c.placement_value ?? '',
      })
      setLoading(false)
    }
    fetchCampaign()
  }, [id, isEditing, navigate])

  // Scroll vers le champ en erreur
  useEffect(() => {
    if (!error?.field) return
    document.getElementById(`cf-${error.field}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [error])

  const fail = (field, message) => setError({ field, message })
  const invalid = (field) => (error?.field === field ? true : undefined)
  const renderError = (field) =>
    error?.field === field ? (
      <p className={styles.fieldError} role="alert">
        <AlertCircle size={14} />
        {error.message}
      </p>
    ) : null

  const clearError = (name) => { if (error?.field === name) setError(null) }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? (value === '' ? '' : Number(value)) : value)
    }))
    clearError(name)
  }

  const setField = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }))
    clearError(name)
  }

  // Sélection d'une création : l'annonceur suit automatiquement
  const handleCreativeChange = (creativeId) => {
    const creative = creatives.find(c => c.id === creativeId)
    setFormData(prev => ({
      ...prev,
      creative_id: creativeId,
      advertiser_id: creative?.advertiser_id || '',
    }))
    clearError('creative_id')
  }

  const handleArrayToggle = (field, value) => {
    setFormData(prev => {
      const current = prev[field]
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value]
      return { ...prev, [field]: updated }
    })
    clearError(field)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!formData.nom.trim()) return fail('nom', 'Le nom est requis.')
    if (!formData.creative_id) return fail('creative_id', 'La création vidéo est requise.')
    if (!formData.advertiser_id) return fail('creative_id', 'Aucun annonceur associé à cette création.')
    if (formData.target_video_types.length === 0) return fail('target_video_types', 'Sélectionnez au moins un type de vidéo.')
    if (formData.target_modules.length === 0) return fail('target_modules', 'Sélectionnez au moins un module.')

    setSaving(true)

    const payload = {
      ...formData,
      starts_at: new Date(formData.starts_at).toISOString(),
      ends_at: formData.ends_at ? new Date(formData.ends_at).toISOString() : null,
      max_views_per_user_total: formData.max_views_per_user_total === '' ? null : Number(formData.max_views_per_user_total),
      max_views_per_user_per_video: formData.max_views_per_user_per_video === '' ? null : Number(formData.max_views_per_user_per_video),
      min_hours_between_views: formData.min_hours_between_views === '' ? null : Number(formData.min_hours_between_views),
      max_impressions_total: formData.max_impressions_total === '' ? null : Number(formData.max_impressions_total),
      placement_value: formData.placement_value === '' ? null : Number(formData.placement_value),
    }

    const rpc = isEditing ? 'admin_update_campaign' : 'admin_create_campaign'
    const params = isEditing ? { p_id: id, p_payload: payload } : { p_payload: payload }

    const { data, error } = await supabase.rpc(rpc, params)
    setSaving(false)

    if (error || !data?.success) {
      setError({ field: null, message: error?.message || data?.errors?.[0] || 'Erreur lors de l’enregistrement' })
    } else {
      toast.success(isEditing ? 'Campagne mise à jour' : 'Campagne créée avec succès')
      navigate('/admin/ads/campaigns')
    }
  }

  // Nom de l'annonceur courant (pour l'affichage readonly)
  const currentAdvertiserName = useMemo(() => {
    if (!formData.advertiser_id) return null
    return advertisers.find(a => a.id === formData.advertiser_id)?.nom || null
  }, [advertisers, formData.advertiser_id])

  const creativeOptions = useMemo(
    () => creatives.map(c => ({
      value: c.id,
      label: c.titre,
      hint: c.advertiser_nom || undefined,
      image: c.thumbnail_url || undefined,
    })),
    [creatives]
  )

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <span className={styles.spinner} />
          Chargement de la campagne…
        </div>
      </div>
    )
  }

  const unitForPlacement = formData.placement_mode === 'custom_percent' ? '%' : 's'

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/admin/ads/campaigns" className={styles.crumb}>
          <ChevronLeft size={16} />
          Campagnes
        </Link>
        <h1 className={styles.title}>{isEditing ? 'Modifier la campagne' : 'Nouvelle campagne'}</h1>
        <p className={styles.subtitle}>Configurez les règles de diffusion publicitaire.</p>
      </header>

      <form id="campaignForm" onSubmit={handleSubmit} className={styles.form} noValidate>

        {/* ── Section 1 : Général ── */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionIcon}><Settings size={18} /></span>
            <div>
              <h2 className={styles.sectionTitle}>Informations générales</h2>
              <p className={styles.sectionDesc}>Identité de la campagne, création diffusée et période.</p>
            </div>
          </div>
          <div className={styles.sectionBody}>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-nom">Nom de la campagne<span className={styles.req}>*</span></label>
                <input
                  id="cf-nom" className={styles.input} type="text" name="nom"
                  value={formData.nom} onChange={handleChange}
                  placeholder="Ex : Lancement Été 2026"
                  data-invalid={invalid('nom')} autoComplete="off"
                />
                {renderError('nom')}
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-priority">Priorité</label>
                <input
                  id="cf-priority" className={styles.input} type="number" inputMode="numeric" name="priority"
                  value={formData.priority} onChange={handleChange} min="0" placeholder="0"
                />
                <span className={styles.hint}>Plus la valeur est haute, plus la pub est prioritaire.</span>
              </div>

              {/* Création AVANT annonceur : ordre logique */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-creative_id">Création vidéo<span className={styles.req}>*</span></label>
                <CustomSelect
                  id="cf-creative_id"
                  value={formData.creative_id}
                  onChange={handleCreativeChange}
                  options={creativeOptions}
                  placeholder="Sélectionner une création"
                  searchable={creativeOptions.length > 6}
                  invalid={invalid('creative_id')}
                  withAvatar
                />
                {renderError('creative_id')}
              </div>

              {/* Annonceur : lecture seule, déduit de la création */}
              <div className={styles.field}>
                <span className={styles.label}>Annonceur</span>
                <div className={styles.readonly} data-empty={!formData.creative_id || undefined}>
                  <Lock size={14} className={styles.readonlyIcon} />
                  <span className={styles.readonlyValue}>
                    {formData.creative_id
                      ? (currentAdvertiserName || 'Chargement…')
                      : 'Sélectionnez d’abord une création'}
                  </span>
                </div>
                <span className={styles.hint}>Déduit automatiquement de la création publicitaire.</span>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-starts_at">Date de début</label>
                <input
                  id="cf-starts_at" className={styles.input} type="datetime-local" name="starts_at"
                  value={formData.starts_at} onChange={handleChange}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-ends_at">Date de fin<span className={styles.opt}>optionnel</span></label>
                <input
                  id="cf-ends_at" className={styles.input} type="datetime-local" name="ends_at"
                  value={formData.ends_at} onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── Section 2 : Ciblage ── */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionIcon}><Target size={18} /></span>
            <div>
              <h2 className={styles.sectionTitle}>Ciblage</h2>
              <p className={styles.sectionDesc}>Où et pour qui la publicité peut être diffusée.</p>
            </div>
          </div>
          <div className={styles.sectionBody}>
            <div className={styles.groupBlock}>
              <span className={styles.label} id="lbl-types">Types de vidéos<span className={styles.req}>*</span></span>
              <ChipGroup
                id="cf-target_video_types" labelledBy="lbl-types" options={VIDEO_TYPES}
                selected={formData.target_video_types}
                onToggle={(v) => handleArrayToggle('target_video_types', v)}
                invalid={invalid('target_video_types')}
              />
              {renderError('target_video_types')}
            </div>

            <div className={styles.groupBlock}>
              <span className={styles.label} id="lbl-modules">Modules<span className={styles.req}>*</span></span>
              <ChipGroup
                id="cf-target_modules" labelledBy="lbl-modules" options={MODULES}
                selected={formData.target_modules}
                onToggle={(v) => handleArrayToggle('target_modules', v)}
                invalid={invalid('target_modules')}
              />
              {renderError('target_modules')}
            </div>

            <div className={styles.groupBlock}>
              <span className={styles.label} id="lbl-roles">Rôles utilisateurs<span className={styles.opt}>optionnel</span></span>
              <ChipGroup
                id="cf-target_user_roles" labelledBy="lbl-roles" options={ROLES}
                selected={formData.target_user_roles}
                onToggle={(v) => handleArrayToggle('target_user_roles', v)}
              />
              <span className={styles.hint}>Aucune sélection = cible tous les rôles.</span>
            </div>
          </div>
        </section>

        {/* ── Section 3 : Placement ── */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionIcon}><Activity size={18} /></span>
            <div>
              <h2 className={styles.sectionTitle}>Placement & diffusion</h2>
              <p className={styles.sectionDesc}>Quelles vidéos sont éligibles et à quel moment la pub apparaît.</p>
            </div>
          </div>
          <div className={styles.sectionBody}>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-video_selection_mode">Mode de sélection des vidéos</label>
                <CustomSelect
                  id="cf-video_selection_mode"
                  value={formData.video_selection_mode}
                  onChange={(v) => setField('video_selection_mode', v)}
                  options={SELECTION_MODES}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-max_videos">Nombre max de vidéos éligibles</label>
                <input
                  id="cf-max_videos" className={styles.input} type="number" inputMode="numeric" name="max_videos"
                  value={formData.max_videos} onChange={handleChange} min="0"
                />
                <span className={styles.hint}>0 = illimité.</span>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-placement_mode">Moment d’apparition</label>
                <CustomSelect
                  id="cf-placement_mode"
                  value={formData.placement_mode}
                  onChange={(v) => setField('placement_mode', v)}
                  options={PLACEMENT_MODES}
                />
              </div>
              {['custom_percent', 'custom_seconds'].includes(formData.placement_mode) && (
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="cf-placement_value">Valeur personnalisée</label>
                  <div className={styles.inputWrap}>
                    <input
                      id="cf-placement_value" className={styles.input} type="number" inputMode="numeric" name="placement_value"
                      value={formData.placement_value} onChange={handleChange}
                      placeholder={formData.placement_mode === 'custom_percent' ? 'Ex : 40' : 'Ex : 30'}
                    />
                    <span className={styles.suffix}>{unitForPlacement}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Section 4 : Limites ── */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionIcon}><Clock size={18} /></span>
            <div>
              <h2 className={styles.sectionTitle}>Limites & fréquence</h2>
              <p className={styles.sectionDesc}>Évitez la saturation : plafonds par utilisateur et globaux.</p>
            </div>
          </div>
          <div className={styles.sectionBody}>
            <div className={styles.grid3}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-max_views_per_user_total">Max vues / utilisateur</label>
                <input
                  id="cf-max_views_per_user_total" className={styles.input} type="number" inputMode="numeric"
                  name="max_views_per_user_total" value={formData.max_views_per_user_total}
                  onChange={handleChange} min="0" placeholder="Illimité"
                />
                <span className={styles.hint}>Total, toutes vidéos confondues.</span>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-max_views_per_user_per_video">Max vues / utilisateur / vidéo</label>
                <input
                  id="cf-max_views_per_user_per_video" className={styles.input} type="number" inputMode="numeric"
                  name="max_views_per_user_per_video" value={formData.max_views_per_user_per_video}
                  onChange={handleChange} min="0" placeholder="Illimité"
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-min_hours_between_views">Délai entre 2 vues</label>
                <div className={styles.inputWrap}>
                  <input
                    id="cf-min_hours_between_views" className={styles.input} type="number" inputMode="numeric"
                    name="min_hours_between_views" value={formData.min_hours_between_views}
                    onChange={handleChange} min="0" placeholder="Aucun"
                  />
                  <span className={styles.suffix}>h</span>
                </div>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <span className={styles.label} id="lbl-window">Fenêtre de calcul des vues max</span>
                <Segmented
                  labelledBy="lbl-window"
                  options={CAP_WINDOWS}
                  value={formData.view_cap_window}
                  onChange={(v) => setField('view_cap_window', v)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-max_impressions_total">Plafond total de diffusions</label>
                <input
                  id="cf-max_impressions_total" className={styles.input} type="number" inputMode="numeric"
                  name="max_impressions_total" value={formData.max_impressions_total}
                  onChange={handleChange} min="0" placeholder="Illimité"
                />
                <span className={styles.hint}>Global, tous utilisateurs confondus.</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Section 5 : Comportement ── */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionIcon}><ShieldAlert size={18} /></span>
            <div>
              <h2 className={styles.sectionTitle}>Comportement</h2>
              <p className={styles.sectionDesc}>Contrôle de l’utilisateur pendant la publicité.</p>
            </div>
          </div>
          <div className={styles.sectionBody}>
            <div className={styles.toggleRow}>
              <div className={styles.toggleText}>
                <span className={styles.toggleTitle} id="lbl-skippable">Publicité passable</span>
                <span className={styles.hint}>L’utilisateur peut passer la pub.</span>
              </div>
              <button
                type="button" role="switch" aria-checked={formData.skippable} aria-labelledby="lbl-skippable"
                className={styles.toggle}
                onClick={() => setFormData(p => ({ ...p, skippable: !p.skippable }))}
              >
                <span className={styles.knob} />
              </button>
            </div>

            {formData.skippable && (
              <div className={styles.field}>
                <label className={styles.label} htmlFor="cf-skip_after_seconds">Passable après</label>
                <div className={styles.inputWrap}>
                  <input
                    id="cf-skip_after_seconds" className={styles.input} type="number" inputMode="numeric"
                    name="skip_after_seconds" value={formData.skip_after_seconds}
                    onChange={handleChange} min="0"
                  />
                  <span className={styles.suffix}>s</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {error && !error.field && (
          <div className={styles.errorBanner} role="alert">
            <AlertCircle size={18} />
            {error.message}
          </div>
        )}

        {/* ── Barre d'actions flottante ── */}
        <div className={styles.bar}>
          <span className={styles.barNote}><span className={styles.req}>*</span> Champs obligatoires</span>
          <div className={styles.barActions}>
            <button type="button" className={styles.btnCancel} onClick={() => navigate('/admin/ads/campaigns')} disabled={saving}>
              Annuler
            </button>
            <button type="submit" className={styles.btnSave} disabled={saving}>
              {saving ? <span className={`${styles.spinner} ${styles.spinnerLight}`} /> : <Save size={16} />}
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}