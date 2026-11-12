import { useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Plus, Play, Pause, Edit2, Megaphone, ChevronLeft, ChevronRight,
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
  draft: { label: 'Brouillon' },
  scheduled: { label: 'Planifiée' },
  active: { label: 'Active' },
  paused: { label: 'En pause' },
  stopped: { label: 'Arrêtée' },
  ended: { label: 'Terminée' },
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

const isMobile = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })

const fmtNum = (n) => (Number(n) || 0).toLocaleString('fr-FR')

export default function AdminCampaigns() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('')
  const [menuOpen, setMenuOpen] = useState(null) // { campaign, pos }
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

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(null)
    if (restoreFocus) triggerRef.current?.focus?.({ preventScroll: true })
  }, [])

  // Fermeture : Échap, clic extérieur, scroll / resize (desktop)
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => { if (e.key === 'Escape') closeMenu() }
    const onDown = (e) => {
      if (menuRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return
      closeMenu(false)
    }
    const onScroll = (e) => {
      if (isMobile() || menuRef.current?.contains(e.target)) return
      closeMenu(false)
    }
    const onResize = () => { if (!isMobile()) closeMenu(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen, closeMenu])

  // Focus sur le premier élément à l'ouverture
  useEffect(() => {
    if (!menuOpen) return
    const t = setTimeout(() => menuRef.current?.querySelector('[role="menuitem"]')?.focus({ preventScroll: true }), 0)
    return () => clearTimeout(t)
  }, [menuOpen])

  const openMenu = (e, campaign) => {
    if (menuOpen?.campaign.id === campaign.id) { closeMenu(); return }
    const btn = e.currentTarget
    triggerRef.current = btn
    const r = btn.getBoundingClientRect()
    const count = (TRANSITIONS[campaign.statut] || []).length
    const estimated = count * 40 + 76
    const below = window.innerHeight - r.bottom
    const flip = below < estimated + 16 && r.top > below
    setMenuOpen({
      campaign,
      pos: {
        right: Math.max(8, window.innerWidth - r.right),
        top: flip ? undefined : r.bottom + 6,
        bottom: flip ? window.innerHeight - r.top + 6 : undefined
      }
    })
  }

  const onMenuKey = (e) => {
    const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])]
    const i = items.indexOf(document.activeElement)
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus() }
    else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus() }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus() }
    else if (e.key === 'Tab') closeMenu()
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
  const menuTransitions = menuOpen ? TRANSITIONS[menuOpen.campaign.statut] || [] : []

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Campagnes publicitaires</h1>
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
        <div className={styles.tabs} role="group" aria-label="Filtrer par statut">
          {STATUS_TABS.map(t => (
            <button
              key={t.value}
              type="button"
              aria-pressed={filterStatut === t.value}
              onClick={() => setFilterStatut(t.value)}
              className={`${styles.tab} ${filterStatut === t.value ? styles.tabActive : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {total > 0 && !loading && <span className={styles.count}>{total} campagne{total > 1 ? 's' : ''}</span>}
      </div>

      {error && <div className={styles.stateError} role="alert">{error}</div>}

      {loading && campaigns.length === 0 && (
        <div className={styles.card}>
          {[1, 2, 3].map(i => (
            <div key={i} className={styles.skeleton}>
              <span className={styles.skThumb} />
              <span className={styles.skLines}>
                <span className={styles.skLine} />
                <span className={styles.skLine} />
              </span>
            </div>
          ))}
        </div>
      )}

      {!loading && campaigns.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}><Megaphone size={22} /></span>
          <h3 className={styles.emptyTitle}>Aucune campagne</h3>
          <p className={styles.emptyDesc}>
            {hasFilters ? 'Aucun résultat pour ces filtres.' : 'Créez votre première campagne publicitaire.'}
          </p>
          {hasFilters && <button type="button" className={styles.linkBtn} onClick={resetFilters}>Réinitialiser les filtres</button>}
        </div>
      )}

      {campaigns.length > 0 && (
        <div className={styles.card}>
          <div className={styles.head} aria-hidden="true">
            <span>Campagne / Création</span>
            <span>Statut</span>
            <span>Diffusions</span>
            <span>Période</span>
            <span />
          </div>
          <ul className={styles.list}>
            {campaigns.map(c => {
              const sMeta = STATUS_MAP[c.statut] || STATUS_MAP.draft
              const hasCap = c.max_impressions_total > 0
              const progress = hasCap ? Math.min((c.impressions_count / c.max_impressions_total) * 100, 100) : 0
              const isBusy = busyId === c.id
              const isMenuOpen = menuOpen?.campaign.id === c.id
              const transitions = TRANSITIONS[c.statut] || []

              return (
                <li key={c.id} className={`${styles.row} ${isBusy ? styles.rowBusy : ''}`}>
                  <div className={styles.cellMain}>
                    <div className={styles.thumbnail}>
                      {c.thumbnail_url ? <img src={c.thumbnail_url} alt="" /> : <Megaphone size={16} />}
                    </div>
                    <div className={styles.mainText}>
                      <span className={styles.mainName}>{c.nom}</span>
                      <span className={styles.subText}>{c.advertiser_nom} · {c.creative_titre}</span>
                    </div>
                  </div>

                  <div className={styles.cellStatus}>
                    <span className={styles.badge} data-status={c.statut}>{sMeta.label}</span>
                  </div>

                  <div className={styles.cellStats}>
                    <div className={styles.statTop}>
                      <span className={styles.statValue}>{fmtNum(c.impressions_count)}</span>
                      {hasCap
                        ? <span className={styles.statCap}>/ {fmtNum(c.max_impressions_total)}</span>
                        : <span className={styles.statCap}>diffusions</span>}
                      {hasCap && <span className={styles.statPct}>{Math.round(progress)}%</span>}
                    </div>
                    {hasCap && (
                      <div
                        className={styles.progressBar}
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress)}
                      >
                        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                      </div>
                    )}
                  </div>

                  <div className={styles.cellDate}>
                    {c.ends_at ? (
                      <span>Fin · {fmtDate(c.ends_at)}</span>
                    ) : (
                      <span className={styles.muted}>Sans date de fin</span>
                    )}
                    {c.starts_at && <span className={styles.dateSub}>Début · {fmtDate(c.starts_at)}</span>}
                  </div>

                  <div className={styles.cellAction}>
                    <button
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => navigate(`/admin/ads/campaigns/${c.id}`)}
                      title="Modifier"
                      aria-label={`Modifier ${c.nom}`}
                    >
                      <Edit2 size={16} />
                    </button>

                    {transitions.length > 0 && (
                      <button
                        type="button"
                        className={`${styles.actionBtn} ${isMenuOpen ? styles.actionBtnActive : ''}`}
                        onClick={(e) => openMenu(e, c)}
                        title="Changer le statut"
                        aria-label={`Changer le statut de ${c.nom}`}
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                      >
                        <MoreVertical size={16} />
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Pagination">
          <span className={styles.pageInfo}>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} sur {total}</span>
          <div className={styles.pageBtns}>
            <button type="button" className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage(p => p - 1)} aria-label="Page précédente"><ChevronLeft size={16} /></button>
            <span className={styles.pageCurrent}>{page} / {totalPages}</span>
            <button type="button" className={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} aria-label="Page suivante"><ChevronRight size={16} /></button>
          </div>
        </nav>
      )}

      {/* Menu de statut : portail → jamais coupé par la carte, bottom sheet sur mobile */}
      {menuOpen && createPortal(
        <>
          <div className={styles.menuBackdrop} />
          <div
            ref={menuRef}
            className={styles.menu}
            role="menu"
            aria-label="Changer le statut"
            style={{
              '--right': `${menuOpen.pos.right}px`,
              '--top': menuOpen.pos.top !== undefined ? `${menuOpen.pos.top}px` : undefined,
              '--bottom': menuOpen.pos.bottom !== undefined ? `${menuOpen.pos.bottom}px` : undefined
            }}
            onKeyDown={onMenuKey}
          >
            <div className={styles.sheetHandle} />
            <div className={styles.menuHeader}>
              <span className={styles.menuEyebrow}>Changer le statut</span>
              <span className={styles.menuName}>{menuOpen.campaign.nom}</span>
            </div>
            {menuTransitions.map((tr, idx) => {
              const Icon = tr.icon
              const prev = menuTransitions[idx - 1]
              return (
                <div key={tr.to + tr.label}>
                  {tr.tone === 'danger' && prev && prev.tone !== 'danger' && <div className={styles.menuSep} />}
                  <button
                    type="button"
                    role="menuitem"
                    className={`${styles.menuItem} ${styles[`tone_${tr.tone}`] || ''}`}
                    onClick={() => handleAction(menuOpen.campaign, tr)}
                  >
                    <Icon size={16} />
                    {tr.label}
                  </button>
                </div>
              )
            })}
          </div>
        </>,
        document.body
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