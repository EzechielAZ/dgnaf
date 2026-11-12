import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Save, Target, Settings, Activity, Clock, ShieldAlert } from 'lucide-react'
import { supabase } from '../../../shared/lib/supabase'
import { useAdminAdvertisers, useAdminCreatives } from '../hooks/useAdminAds'
import styles from './AdminCampaignEdit.module.css'

const VIDEO_TYPES = ['permanente', 'hebdomadaire', 'presentation_produit', 'marketing_affilie']
const MODULES = ['fondation', 'ecommerce']
const ROLES = ['user', 'ambassadeur', 'admin']

export default function AdminCampaignEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Chargement des données pour les selects
  const { advertisers } = useAdminAdvertisers({ pageSize: 100 })
  const { creatives } = useAdminCreatives({ pageSize: 100 })

  // État du formulaire
  const [formData, setFormData] = useState({
    nom: '', description: '', advertiser_id: '', creative_id: '',
    starts_at: new Date().toISOString().slice(0, 16), ends_at: '',
    // Ciblage
    target_video_types: [], target_modules: [], target_user_roles: [],
    target_video_ids: [], exclude_video_ids: [],
    // Placement
    video_selection_mode: 'pick_recent', placement_mode: 'middle', placement_value: '',
    random_min_percent: 20, random_max_percent: 80,
    // Limites
    max_videos: 0, max_views_per_user_total: '', max_views_per_user_per_video: '',
    min_hours_between_views: '', view_cap_window: 'lifetime',
    max_impressions_total: '',
    // Comportement
    skippable: true, skip_after_seconds: 5, priority: 0
  })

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
        // Champs numériques optionnels : '' si NULL pour que l'input soit vide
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? (value === '' ? '' : Number(value)) : value)
    }))
  }

  const handleArrayToggle = (field, value) => {
    setFormData(prev => {
      const current = prev[field]
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value]
      return { ...prev, [field]: updated }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.nom.trim()) return setError('Le nom est requis.')
    if (!formData.advertiser_id) return setError('L’annonceur est requis.')
    if (!formData.creative_id) return setError('La création vidéo est requise.')
    if (formData.target_video_types.length === 0) return setError('Sélectionnez au moins un type de vidéo.')
    if (formData.target_modules.length === 0) return setError('Sélectionnez au moins un module.')

    setSaving(true)

    // Nettoyage : '' → null pour les champs numériques optionnels
    const payload = {
      ...formData,
      starts_at: new Date(formData.starts_at).toISOString(),
      ends_at: formData.ends_at ? new Date(formData.ends_at).toISOString() : null,
      max_views_per_user_total: formData.max_views_per_user_total === '' ? null : Number(formData.max_views_per_user_total),
      max_views_per_user_per_video: formData.max_views_per_user_per_video === '' ? null : Number(formData.max_views_per_user_per_video),
      min_hours_between_views: formData.min_hours_between_views === '' ? null : Number(formData.min_hours_between_views),
      max_impressions_total: formData.max_impressions_total === '' ? null : Number(formData.max_impressions_total),
      placement_value: formData.placement_value === '' ? null : Number(formData.placement_value),
      // Les tableaux vides seront convertis en NULL côté SQL via les helpers _safe_*_array
    }

    const rpc = isEditing ? 'admin_update_campaign' : 'admin_create_campaign'
    const params = isEditing ? { p_id: id, p_payload: payload } : { p_payload: payload }

    const { data, error } = await supabase.rpc(rpc, params)
    setSaving(false)

    if (error || !data?.success) {
      setError(error?.message || data?.errors?.[0] || 'Erreur lors de l’enregistrement')
    } else {
      toast.success(isEditing ? 'Campagne mise à jour' : 'Campagne créée avec succès')
      navigate('/admin/ads/campaigns')
    }
  }

  if (loading) return <div className={styles.loading}>Chargement de la campagne...</div>

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to="/admin/ads/campaigns" className={styles.backBtn}>
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className={styles.title}>{isEditing ? 'Modifier la campagne' : 'Nouvelle campagne'}</h1>
            <p className={styles.subtitle}>Configurez les règles de diffusion publicitaire.</p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.btnCancel} onClick={() => navigate('/admin/ads/campaigns')}>Annuler</button>
          <button type="submit" form="campaignForm" className={styles.btnSave} disabled={saving}>
            {saving ? <span className={styles.spinner} /> : <Save size={16} />}
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </header>

      <form id="campaignForm" onSubmit={handleSubmit} className={styles.formContainer}>

        {/* ── Section 1 : Général ── */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Settings size={18} className={styles.sectionIcon} />
            <h2>Informations générales</h2>
          </div>
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Nom de la campagne *</label>
              <input type="text" name="nom" value={formData.nom} onChange={handleChange} placeholder="Ex: Lancement Été 2026" />
            </div>
            <div className={styles.field}>
              <label>Priorité</label>
              <input type="number" name="priority" value={formData.priority} onChange={handleChange} min="0" placeholder="0" />
              <span className={styles.hint}>Plus la valeur est haute, plus la pub est prioritaire.</span>
            </div>
            <div className={styles.field}>
              <label>Annonceur *</label>
              <select name="advertiser_id" value={formData.advertiser_id} onChange={handleChange}>
                <option value="">Sélectionner...</option>
                {advertisers.map(a => <option key={a.id} value={a.id}>{a.nom}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label>Création Vidéo *</label>
              <select name="creative_id" value={formData.creative_id} onChange={handleChange}>
                <option value="">Sélectionner...</option>
                {creatives.map(c => <option key={c.id} value={c.id}>{c.titre}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label>Date de début</label>
              <input type="datetime-local" name="starts_at" value={formData.starts_at} onChange={handleChange} />
            </div>
            <div className={styles.field}>
              <label>Date de fin (optionnel)</label>
              <input type="datetime-local" name="ends_at" value={formData.ends_at} onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* ── Section 2 : Ciblage ── */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Target size={18} className={styles.sectionIcon} />
            <h2>Ciblage</h2>
          </div>
          <div className={styles.targetGrid}>
            <div className={styles.field}>
              <label className={styles.checkLabel}>Types de vidéos *</label>
              <div className={styles.checkboxGroup}>
                {VIDEO_TYPES.map(t => (
                  <label key={t} className={styles.checkbox}>
                    <input type="checkbox" checked={formData.target_video_types.includes(t)} onChange={() => handleArrayToggle('target_video_types', t)} />
                    {t.replace('_', ' ')}
                  </label>
                ))}
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.checkLabel}>Modules *</label>
              <div className={styles.checkboxGroup}>
                {MODULES.map(m => (
                  <label key={m} className={styles.checkbox}>
                    <input type="checkbox" checked={formData.target_modules.includes(m)} onChange={() => handleArrayToggle('target_modules', m)} />
                    {m}
                  </label>
                ))}
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.checkLabel}>Rôles utilisateurs (optionnel)</label>
              <div className={styles.checkboxGroup}>
                {ROLES.map(r => (
                  <label key={r} className={styles.checkbox}>
                    <input type="checkbox" checked={formData.target_user_roles.includes(r)} onChange={() => handleArrayToggle('target_user_roles', r)} />
                    {r}
                  </label>
                ))}
              </div>
              <span className={styles.hint}>Vide = cible tous les rôles.</span>
            </div>
          </div>
        </section>

        {/* ── Section 3 : Placement ── */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Activity size={18} className={styles.sectionIcon} />
            <h2>Placement & Diffusion</h2>
          </div>
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label>Mode de sélection des vidéos</label>
              <select name="video_selection_mode" value={formData.video_selection_mode} onChange={handleChange}>
                <option value="pick_recent">Vidéos récentes</option>
                <option value="pick_random">Aléatoire</option>
                <option value="first_come">Premier arrivé, premier servi</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Nombre max de vidéos éligibles</label>
              <input type="number" name="max_videos" value={formData.max_videos} onChange={handleChange} min="0" />
              <span className={styles.hint}>0 = illimité.</span>
            </div>
            <div className={styles.field}>
              <label>Moment d'apparition</label>
              <select name="placement_mode" value={formData.placement_mode} onChange={handleChange}>
                <option value="start">Au début</option>
                <option value="early">Tôt (25%)</option>
                <option value="middle">Au milieu (50%)</option>
                <option value="late">Tard (75%)</option>
                <option value="end">À la fin</option>
                <option value="custom_percent">Pourcentage personnalisé</option>
                <option value="custom_seconds">Secondes personnalisées</option>
                <option value="random">Aléatoire</option>
              </select>
            </div>
            {['custom_percent', 'custom_seconds'].includes(formData.placement_mode) && (
              <div className={styles.field}>
                <label>Valeur personnalisée</label>
                <input type="number" name="placement_value" value={formData.placement_value} onChange={handleChange} placeholder={formData.placement_mode === 'custom_percent' ? 'Ex: 40' : 'Ex: 30'} />
              </div>
            )}
          </div>
        </section>

        {/* ── Section 4 : Limites ── */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Clock size={18} className={styles.sectionIcon} />
            <h2>Limites & Fréquence</h2>
          </div>
          <div className={styles.grid3}>
            <div className={styles.field}>
              <label>Max vues / utilisateur (total)</label>
              <input type="number" name="max_views_per_user_total" value={formData.max_views_per_user_total} onChange={handleChange} placeholder="Illimité" />
            </div>
            <div className={styles.field}>
              <label>Max vues / utilisateur / vidéo</label>
              <input type="number" name="max_views_per_user_per_video" value={formData.max_views_per_user_per_video} onChange={handleChange} placeholder="Illimité" />
            </div>
            <div className={styles.field}>
              <label>Délai entre 2 vues (heures)</label>
              <input type="number" name="min_hours_between_views" value={formData.min_hours_between_views} onChange={handleChange} placeholder="Aucun délai" />
            </div>
          </div>
          <div className={styles.grid2} style={{ marginTop: '16px' }}>
            <div className={styles.field}>
              <label>Fenêtre de calcul (pour les vues max)</label>
              <select name="view_cap_window" value={formData.view_cap_window} onChange={handleChange}>
                <option value="lifetime">Sur toute la vie de la campagne</option>
                <option value="day">Par jour</option>
                <option value="week">Par semaine</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Plafond total de diffusions (Global)</label>
              <input type="number" name="max_impressions_total" value={formData.max_impressions_total} onChange={handleChange} placeholder="Illimité" />
            </div>
          </div>
        </section>

        {/* ── Section 5 : Comportement ── */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <ShieldAlert size={18} className={styles.sectionIcon} />
            <h2>Comportement</h2>
          </div>
          <div className={styles.grid2}>
            <div className={styles.toggleRow}>
              <div>
                <label className={styles.toggleLabel}>Publicité "Skippable"</label>
                <p className={styles.hint}>L'utilisateur peut passer la pub.</p>
              </div>
              <button
                type="button" role="switch" aria-checked={formData.skippable}
                className={`${styles.toggle} ${formData.skippable ? styles.toggleOn : ''}`}
                onClick={() => setFormData(p => ({ ...p, skippable: !p.skippable }))}
              >
                <span className={styles.toggleKnob} />
              </button>
            </div>
            {formData.skippable && (
              <div className={styles.field}>
                <label>Passable après (secondes)</label>
                <input type="number" name="skip_after_seconds" value={formData.skip_after_seconds} onChange={handleChange} min="0" />
              </div>
            )}
          </div>
        </section>

        {error && <div className={styles.errorBanner}>{error}</div>}

      </form>
    </div>
  )
}