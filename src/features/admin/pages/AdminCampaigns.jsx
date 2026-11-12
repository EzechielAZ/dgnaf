import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { 
  Plus, Play, Pause, Edit2, Megaphone, ChevronLeft, ChevronRight, BarChart2, 
  MoreVertical, Calendar, Square, CheckCircle2
} from 'lucide-react'
import { useAdminCampaigns } from '../hooks/useAdminAds'
import AdminToolbar from '../components/AdminToolbar'
import ConfirmDialog from '../components/ConfirmDialog'
import ScheduleCampaignModal from '../components/ScheduleCampaignModal'
import styles from './AdminCampaigns.module.css'

const STATUS_TABS = [
  { value: '', label: 'Toutes' },
  { value: 'draft', label: 'Brouillons' },
  { value: 'scheduled', label: 'Planifiées' },
  { value: 'active', label: 'Actives' },
  { value: 'paused', label: 'En pause' },
  { value: 'stopped', label: 'Arrêtées' },
  { value: 'ended', label: 'Terminées' },
]

const STATUS_MAP = {
  draft: { label: 'Brouillon', cls: 'statusDraft' },
  scheduled: { label: 'Planifiée', cls: 'statusScheduled' },
  active: { label: 'Active', cls: 'statusActive' },
  paused: { label: 'En pause', cls: 'statusPaused' },
  stopped: { label: 'Arrêtée', cls: 'statusStopped' },
  ended: { label: 'Terminée', cls: 'statusEnded' },
}

// Transitions disponibles par statut.
// "Planifier" est intercepté dans handleAction pour ouvrir la modale de date.
// Les garde-fous métier sont vérifiés côté SQL (RPC admin_change_campaign_status).
const TRANSITIONS = {
  draft: [
    { to: 'active', label: 'Activer maintenant', icon: Play, tone: 'ok' },
    { to: 'scheduled', label: 'Planifier', icon: Calendar, tone: 'neutral' },
  ],
  scheduled: [
    { to: 'active', label: 'Activer maintenant', icon: Play, tone: 'ok' },
    { to: 'paused', label: 'Mettre en pause', icon: Pause, tone: 'warn' },
    { to: 'draft', label: 'Annuler la planification', icon: Edit2, tone: 'neutral' },
    { to: 'stopped', label: 'Arrêter', icon: Square, tone: 'danger', confirm: true },
  ],
  active: [
    { to: 'paused', label: 'Mettre en pause', icon: Pause, tone: 'warn' },
    { to: 'ended', label: 'Terminer', icon: CheckCircle2, tone: 'danger', confirm: true },
  ],
  paused: [
    { to: 'active', label: 'Reprendre', icon: Play, tone: 'ok' },
    { to: 'stopped', label: 'Arrêter', icon: Square, tone: 'danger', confirm: true },
  ],
  stopped: [
    { to: 'active', label: 'Relancer', icon: Play, tone: 'ok' },
    { to: 'draft', label: 'Repasser en brouillon', icon: Edit2, tone: 'neutral' },
  ],
  ended: [
    { to: 'draft', label: 'Repasser en brouillon', icon: Edit2, tone: 'neutral', confirm: true },
  ],
}

export default function AdminCampaigns() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')
  const [menuOpen, setMenuOpen] = useState(null)
  const [confirmAction, setConfirmAction] = useState(null)
  const [scheduleModal, setScheduleModal] = useState(null)
  const [scheduling, setScheduling] = useState(false)
  const [busyId, setBusyId] = useState(null)
  
  const menuRef = useRef(null)
  const triggerRef = useRef(null)

  const { campaigns, total, pageSize, totalPages, loading, error, changeStatus, update } = useAdminCampaigns({ 
    page, search, statut: filterStatut 
  })

  useEffect(() => { setPage(1) }, [search, filterStatut])

  // Fermer le menu au clic extérieur / touche Escape
  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(null)
    if (restoreFocus) triggerRef.current?.focus?.()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => { if (e.key === 'Escape') closeMenu() }
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) closeMenu(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [menuOpen, closeMenu])

  const openMenu = (e, campaign) => {
    if (menuOpen?.id === campaign.id) { closeMenu(); return }
    triggerRef.current = e.currentTarget
    setMenuOpen(campaign)
  }

  const handleAction = async (campaign, transition) => {
    closeMenu(false)
    
    // Planifier : ouvre la modale de sélection de date
    if (transition.to === 'scheduled') {
      setScheduleModal(campaign)
      return
    }
    
    if (transition.confirm) {
      setConfirmAction({ campaign, transition })
      return
    }
    await executeChange(campaign, transition)
  }

  const executeChange = async (campaign, transition) => {
    setBusyId(campaign.id)
    const res = await changeStatus(campaign.id, transition.to, `Action manuelle: ${transition.label}`)
    setBusyId(null)
    
    if (res.data?.success) {
      const mat = res.data.videos_materialized
      toast.success(
        transition.to === 'active' && mat > 0
          ? `Campagne activée (${mat} vidéo${mat > 1 ? 's' : ''} matérialisée${mat > 1 ? 's' : ''})`
          : `Campagne : ${transition.label.toLowerCase()}`
      )
    } else {
      toast.error(res.data?.errors?.[0] || 'Erreur lors du changement de statut')
    }
  }

  const confirmExecute = async () => {
    if (!confirmAction) return
    const { campaign, transition } = confirmAction
    setConfirmAction(null)
    await executeChange(campaign, transition)
  }

  // Planification : mise à jour de la date puis du statut
  const executeSchedule = async (startsAtIso) => {
    if (!scheduleModal) return
    setScheduling(true)

    // Étape 1 : mettre à jour la date de démarrage
    const updateRes = await update(scheduleModal.id, {
      starts_at: new Date(startsAtIso).toISOString(),
    })

    if (!updateRes.data?.success) {
      setScheduling(false)
      toast.error(updateRes.data?.errors?.[0] || 'Erreur lors de la mise à jour de la date')
      return
    }

    // Étape 2 : changer le statut vers scheduled
    const statusRes = await changeStatus(
      scheduleModal.id,
      'scheduled',
      `Planifiée pour le ${new Date(startsAtIso).toLocaleString('fr-FR')}`
    )
    setScheduling(false)

    if (statusRes.data?.success) {
      toast.success(`Campagne planifiée pour le ${new Date(startsAtIso).toLocaleString('fr-FR')}`)
      setScheduleModal(null)
    } else {
      toast.error(statusRes.data?.errors?.[0] || 'Erreur lors de la planification')
    }
  }

  const hasFilters = Boolean(search || filterStatut)
  const resetFilters = () => { setSearch(''); setFilterStatut('') }

  return (
    <div className={styles.page} onClick={() => menuOpen && closeMenu(false)}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Campagnes Publicitaires</h1>
          <p className={styles.subtitle}>Configurez le ciblage, le placement et les limites de diffusion.</p>
        </div>
        <Link to="/admin/ads/campaigns/new" className={styles.btnCreate}>
          <Plus size={16} /> Nouvelle campagne
        </Link>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher une campagne..."
      />

      <div className={styles.metaBar}>
        <div className={styles.tabs} role="group">
          {STATUS_TABS.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setFilterStatut(t.value)}
              className={`${styles.tab} ${filterStatut === t.value ? styles.tabActive : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {total > 0 && !loading && <span className={styles.count}>{total} campagne{total > 1 ? 's' : ''}</span>}
      </div>

      {error && <div className={styles.stateError}>{error}</div>}

      {loading && campaigns.length === 0 && (
        <div className={styles.card}>
          {[1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}

      {!loading && campaigns.length === 0 && (
        <div className={styles.emptyState}>
          <Megaphone size={32} className={styles.emptyIcon} />
          <h3 className={styles.emptyTitle}>Aucune campagne</h3>
          <p className={styles.emptyDesc}>
            {hasFilters ? 'Aucun résultat pour ces filtres.' : 'Créez votre première campagne publicitaire.'}
          </p>
          {hasFilters && <button className={styles.linkBtn} onClick={resetFilters}>Réinitialiser les filtres</button>}
        </div>
      )}

      {campaigns.length > 0 && (
        <div className={styles.card}>
          <div className={styles.head}>
            <span>Campagne / Création</span>
            <span>Statut</span>
            <span>Diffusions</span>
            <span>Période</span>
            <span>Actions</span>
          </div>
          <ul className={styles.list}>
            {campaigns.map(c => {
              const sMeta = STATUS_MAP[c.statut] || STATUS_MAP.draft
              const hasCap = c.max_impressions_total > 0
              const progress = hasCap ? Math.min((c.impressions_count / c.max_impressions_total) * 100, 100) : 0
              const isBusy = busyId === c.id
              const isMenuOpen = menuOpen?.id === c.id
              const transitions = TRANSITIONS[c.statut] || []
              
              return (
                <li key={c.id} className={`${styles.row} ${isBusy ? styles.rowBusy : ''}`}>
                  <div className={styles.cellMain}>
                    <div className={styles.thumbnail}>
                      {c.thumbnail_url ? <img src={c.thumbnail_url} alt="" /> : <Megaphone size={16} />}
                    </div>
                    <div className={styles.mainText}>
                      <span className={styles.mainName}>{c.nom}</span>
                      <span className={styles.subText}>{c.advertiser_nom} • {c.creative_titre}</span>
                    </div>
                  </div>

                  <div className={styles.cellStatus}>
                    <span className={`${styles.badge} ${styles[sMeta.cls]}`}>{sMeta.label}</span>
                  </div>

                  <div className={styles.cellStats}>
                    <div className={styles.statRow}>
                      <BarChart2 size={13} className={styles.statIcon} />
                      <span>{c.impressions_count} {hasCap ? `/ ${c.max_impressions_total}` : ''}</span>
                    </div>
                    {hasCap && (
                      <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                      </div>
                    )}
                  </div>

                  <div className={styles.cellDate}>
                    {c.ends_at ? (
                      <span>Fin : {new Date(c.ends_at).toLocaleDateString('fr-FR')}</span>
                    ) : (
                      <span className={styles.muted}>Sans fin</span>
                    )}
                  </div>

                  <div className={styles.cellAction}>
                    <button 
                      className={styles.actionBtn} 
                      onClick={() => navigate(`/admin/ads/campaigns/${c.id}`)}
                      title="Modifier"
                    >
                      <Edit2 size={16} />
                    </button>

                    {transitions.length > 0 && (
                      <button 
                        className={`${styles.actionBtn} ${isMenuOpen ? styles.actionBtnActive : ''}`}
                        onClick={(e) => { e.stopPropagation(); openMenu(e, c); }}
                        title="Changer le statut"
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                      >
                        <MoreVertical size={16} />
                      </button>
                    )}

                    {isMenuOpen && (
                      <div 
                        ref={menuRef} 
                        className={styles.menu} 
                        onClick={e => e.stopPropagation()}
                        role="menu"
                      >
                        <div className={styles.menuHeader}>
                          Changer le statut
                        </div>
                        {transitions.map(tr => {
                          const Icon = tr.icon
                          return (
                            <button
                              key={tr.to}
                              type="button"
                              role="menuitem"
                              className={`${styles.menuItem} ${styles[`tone_${tr.tone}`]}`}
                              onClick={() => handleAction(c, tr)}
                            >
                              <Icon size={15} />
                              {tr.label}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {totalPages > 1 && (
        <nav className={styles.pagination}>
          <span className={styles.pageInfo}>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} sur {total}</span>
          <div className={styles.pageBtns}>
            <button className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /></button>
            <span className={styles.pageCurrent}>{page} / {totalPages}</span>
            <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={16} /></button>
          </div>
        </nav>
      )}

      <ConfirmDialog
        open={!!confirmAction}
        title={confirmAction ? `${confirmAction.transition.label} ?` : ''}
        message={confirmAction ? `La campagne "${confirmAction.campaign.nom}" va passer au statut "${STATUS_MAP[confirmAction.transition.to]?.label}". Cette action sera enregistrée dans l'historique.` : ''}
        confirmLabel={confirmAction?.transition.label}
        danger={confirmAction?.transition.tone === 'danger'}
        onConfirm={confirmExecute}
        onCancel={() => setConfirmAction(null)}
      />

      <ScheduleCampaignModal
        open={!!scheduleModal}
        campaign={scheduleModal}
        onClose={() => !scheduling && setScheduleModal(null)}
        onSubmit={executeSchedule}
        loading={scheduling}
      />
    </div>
  )
}