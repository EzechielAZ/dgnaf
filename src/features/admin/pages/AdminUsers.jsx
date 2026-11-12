import { useState, useEffect, useRef, useCallback } from 'react'
import { toast } from 'sonner'
import {
  MoreVertical,
  ShieldAlert,
  Ban,
  CheckCircle2,
  UserCog,
  UserMinus,
  Crown,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react'
import { useAdminUsers } from '../hooks/useAdminUsers'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import AdminToolbar from '../components/AdminToolbar'
import ConfirmDialog from '../components/ConfirmDialog'
import styles from './AdminUsers.module.css'

/* ─────────────────────────────────────────────────────────────
   Configuration
   ───────────────────────────────────────────────────────────── */

const ROLE_OPTIONS = [
  { value: '', label: 'Tous les rôles' },
  { value: 'user', label: 'Membres' },
  { value: 'ambassadeur', label: 'Ambassadeurs' },
  { value: 'admin', label: 'Administrateurs' },
]

const STATUS_TABS = [
  { value: '', label: 'Tous' },
  { value: 'actif', label: 'Actifs' },
  { value: 'suspendu', label: 'Suspendus' },
  { value: 'banni', label: 'Bannis' },
]

const ROLE_META = {
  user:        { label: 'Membre',      cls: 'roleUser' },
  ambassadeur: { label: 'Ambassadeur', cls: 'roleAmbassador' },
  admin:       { label: 'Admin',       cls: 'roleAdmin' },
}

const STATUS_META = {
  actif:    { label: 'Actif',    cls: 'statusActive',    icon: CheckCircle2 },
  suspendu: { label: 'Suspendu', cls: 'statusSuspended', icon: ShieldAlert },
  banni:    { label: 'Banni',    cls: 'statusBanned',    icon: Ban },
}

/* Toutes les actions possibles, avec leur libellé, leur ton et leur effet. */
const ACTIONS = {
  activate: {
    group: 'status',
    label: 'Activer le compte',
    confirmLabel: 'Activer',
    icon: CheckCircle2,
    tone: 'ok',
    danger: false,
    describe: 'Son statut passera à « Actif ».',
    run: (api, u) => api.updateStatus(u.id, 'actif'),
  },
  suspend: {
    group: 'status',
    label: 'Suspendre',
    confirmLabel: 'Suspendre',
    icon: ShieldAlert,
    tone: 'warn',
    danger: false,
    describe: 'Son statut passera à « Suspendu ». Vous pourrez le réactiver à tout moment.',
    run: (api, u) => api.updateStatus(u.id, 'suspendu'),
  },
  ban: {
    group: 'status',
    label: 'Bannir',
    confirmLabel: 'Bannir',
    icon: Ban,
    tone: 'danger',
    danger: true,
    describe: 'Son statut passera à « Banni ». Vous pourrez le réactiver ensuite.',
    run: (api, u) => api.updateStatus(u.id, 'banni'),
  },
  promote_ambassador: {
    group: 'role',
    label: 'Promouvoir ambassadeur',
    confirmLabel: 'Promouvoir',
    icon: UserCog,
    tone: 'neutral',
    danger: false,
    describe: 'Son rôle passera à « Ambassadeur ».',
    run: (api, u) => api.updateRole(u.id, 'ambassadeur'),
  },
  demote_user: {
    group: 'role',
    label: 'Rétrograder en membre',
    confirmLabel: 'Rétrograder',
    icon: UserMinus,
    tone: 'neutral',
    danger: false,
    describe: 'Son rôle passera à « Membre ».',
    run: (api, u) => api.updateRole(u.id, 'user'),
  },
  promote_admin: {
    group: 'role',
    label: 'Promouvoir administrateur',
    confirmLabel: 'Promouvoir admin',
    icon: Crown,
    tone: 'danger',
    danger: true,
    describe: 'Il obtiendra les droits d’administration de la plateforme.',
    run: (api, u) => api.updateRole(u.id, 'admin'),
  },
}

const GROUP_LABELS = { status: 'Statut du compte', role: 'Rôle' }

function actionsFor(u) {
  const out = []
  if (u.statut !== 'actif') out.push('activate')
  if (u.statut === 'actif') out.push('suspend')
  if (u.statut !== 'banni') out.push('ban')
  out.push(u.role === 'user' ? 'promote_ambassador' : 'demote_user')
  out.push('promote_admin')
  return out
}

/* ─────────────────────────────────────────────────────────────
   Utilitaires
   ───────────────────────────────────────────────────────────── */

const cx = (...c) => c.filter(Boolean).join(' ')

const fmtDate = d => {
  if (!d) return '—'
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

const MOBILE_MAX = 720
const MENU_WIDTH = 252

function RoleBadge({ role }) {
  const meta = ROLE_META[role] || ROLE_META.user
  return <span className={cx(styles.badge, styles[meta.cls])}>{meta.label}</span>
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.actif
  const Icon = meta.icon
  return (
    <span className={cx(styles.badge, styles[meta.cls])}>
      <Icon size={11} strokeWidth={2.4} aria-hidden="true" />
      {meta.label}
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────
   Page
   ───────────────────────────────────────────────────────────── */

export default function AdminUsers() {
  const { user: currentUser } = useAuthContext()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [filterStatut, setFilterStatut] = useState('')

  const [menu, setMenu] = useState(null)             // { user, sheet, style }
  const [confirmAction, setConfirmAction] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => { setPage(1) }, [search, filterRole, filterStatut])

  const {
    users, total, pageSize, totalPages, loading, error, updateStatus, updateRole,
  } = useAdminUsers({ page, search, role: filterRole, statut: filterStatut })

  /* ── Menu d'actions ── */
  const closeMenu = useCallback((restoreFocus = true) => {
    setMenu(null)
    if (restoreFocus) triggerRef.current?.focus?.()
  }, [])

  const openMenu = (e, u) => {
    if (menu?.user.id === u.id) { closeMenu(); return }
    triggerRef.current = e.currentTarget
    const r = e.currentTarget.getBoundingClientRect()
    const sheet = window.innerWidth <= MOBILE_MAX
    let style
    if (!sheet) {
      const left = Math.min(Math.max(8, r.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 8)
      const estimatedHeight = 120 + actionsFor(u).length * 40
      const fitsBelow = r.bottom + 6 + estimatedHeight <= window.innerHeight
      style = fitsBelow
        ? { top: r.bottom + 6, left }
        : { bottom: window.innerHeight - r.top + 6, left }
    }
    setMenu({ user: u, sheet, style })
  }

  useEffect(() => {
    if (!menu) return undefined
    const onKey = e => { if (e.key === 'Escape') closeMenu() }
    const onMove = () => closeMenu(false)
    document.addEventListener('keydown', onKey)
    if (!menu.sheet) {
      window.addEventListener('scroll', onMove, true)
      window.addEventListener('resize', onMove)
    }
    const raf = requestAnimationFrame(() => menuRef.current?.querySelector('button')?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onMove, true)
      window.removeEventListener('resize', onMove)
      cancelAnimationFrame(raf)
    }
  }, [menu, closeMenu])

  const onMenuKeyDown = e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const items = Array.from(menuRef.current?.querySelectorAll('button') || [])
    if (!items.length) return
    const i = items.indexOf(document.activeElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length
    items[next].focus()
  }

  const pickAction = type => {
    if (!menu) return
    setConfirmAction({ type, user: menu.user })
    closeMenu(false)
  }

  /* ── Exécution d'une action confirmée ── */
  const handleAction = async () => {
    if (!confirmAction) return
    const { type, user: target } = confirmAction
    setBusyId(target.id)
    let r = null
    try {
      r = await ACTIONS[type].run({ updateStatus, updateRole }, target)
    } catch {
      r = null
    }
    setBusyId(null)
    setConfirmAction(null)

    if (r?.data?.success) toast.success('Utilisateur mis à jour avec succès')
    else toast.error(r?.data?.errors?.[0] || 'Erreur lors de la modification')
  }

  const hasFilters = Boolean(search || filterRole || filterStatut)
  const resetFilters = () => { setSearch(''); setFilterRole(''); setFilterStatut('') }

  const showSkeleton = loading && users.length === 0
  const showEmpty = !loading && !error && users.length === 0

  const confirmMeta = confirmAction ? ACTIONS[confirmAction.type] : null
  const confirmWho = confirmAction?.user?.nom_complet || confirmAction?.user?.email || 'cet utilisateur'

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Utilisateurs</h1>
        <p className={styles.subtitle}>Gérez les membres, leurs rôles et l’état de leur compte.</p>
      </header>

      <AdminToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un nom, un email…"
        filters={[
          { key: 'role', label: 'Rôle', value: filterRole, onChange: setFilterRole, options: ROLE_OPTIONS },
        ]}
      />

      <div className={styles.metaBar}>
        <div className={styles.tabs} role="group" aria-label="Filtrer par statut">
          {STATUS_TABS.map(t => (
            <button
              key={t.value || 'all'}
              type="button"
              aria-pressed={filterStatut === t.value}
              onClick={() => setFilterStatut(t.value)}
              className={cx(styles.tab, filterStatut === t.value && styles.tabActive)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {typeof total === 'number' && !showSkeleton && (
          <span className={styles.count} aria-live="polite">
            {total} utilisateur{total > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {error && <div className={styles.stateError} role="alert">{error}</div>}

      {showSkeleton && (
        <div className={styles.card} aria-busy="true">
          {[0, 1, 2, 3, 4].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}

      {showEmpty && (
        <div className={styles.emptyState}>
          <Users size={28} strokeWidth={1.6} className={styles.emptyIcon} aria-hidden="true" />
          <p className={styles.emptyTitle}>
            {hasFilters ? 'Aucun utilisateur ne correspond à ces critères' : 'Aucun utilisateur pour le moment'}
          </p>
          {hasFilters && (
            <button type="button" className={styles.linkBtn} onClick={resetFilters}>
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}

      {users.length > 0 && (
        <div className={cx(styles.card, loading && styles.cardLoading)} aria-busy={loading}>
          <div className={styles.head} aria-hidden="true">
            <span>Utilisateur</span>
            <span>Rôle</span>
            <span>Statut</span>
            <span>Inscrit le</span>
            <span />
          </div>

          <ul className={styles.list}>
            {users.map(u => {
              const isMe = u.id === currentUser?.id
              const isBusy = busyId === u.id
              const isAdmin = u.role === 'admin'
              const locked = isMe || isAdmin
              const isOpen = menu?.user.id === u.id
              const name = u.nom_complet || 'Anonyme'

              return (
                <li key={u.id} className={cx(styles.row, isBusy && styles.rowBusy)}>
                  <div className={styles.cellUser}>
                    <span className={styles.avatar} aria-hidden="true">
                      {(u.nom_complet || u.email || 'U').charAt(0).toUpperCase()}
                    </span>
                    <div className={styles.userText}>
                      <div className={styles.userName}>
                        <span className={styles.userNameText}>{name}</span>
                        {isMe && <span className={styles.meTag}>Vous</span>}
                      </div>
                      <div className={styles.userEmail}>{u.email}</div>
                    </div>
                  </div>

                  <div className={styles.cellRole}><RoleBadge role={u.role} /></div>
                  <div className={styles.cellStatus}><StatusBadge status={u.statut} /></div>
                  <div className={styles.cellDate}>{fmtDate(u.date_inscription)}</div>

                  <div className={styles.cellAction}>
                    {locked ? (
                      <span
                        className={styles.noAction}
                        title={isMe ? 'Vous ne pouvez pas modifier votre propre compte' : 'Un administrateur ne peut pas être modifié ici'}
                      >
                        —
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={cx(styles.kebab, isOpen && styles.kebabOpen)}
                        aria-label={`Actions pour ${name}`}
                        aria-haspopup="menu"
                        aria-expanded={isOpen}
                        disabled={isBusy}
                        onClick={e => openMenu(e, u)}
                      >
                        <MoreVertical size={18} aria-hidden="true" />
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
          <span className={styles.pageInfo}>
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} sur {total}
          </span>
          <div className={styles.pageBtns}>
            <button
              type="button"
              className={styles.pageBtn}
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              aria-label="Page précédente"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span className={styles.pageCurrent}>{page} / {totalPages}</span>
            <button
              type="button"
              className={styles.pageBtn}
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              aria-label="Page suivante"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}

      {menu && (
        <>
          <div
            className={cx(styles.backdrop, menu.sheet && styles.backdropSheet)}
            onClick={() => closeMenu()}
          />
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Actions pour ${menu.user.nom_complet || menu.user.email}`}
            className={cx(styles.menu, menu.sheet && styles.menuSheet)}
            style={menu.style}
            onKeyDown={onMenuKeyDown}
          >
            <div className={styles.menuHead}>
              <span className={styles.menuHeadName}>{menu.user.nom_complet || 'Anonyme'}</span>
              <span className={styles.menuHeadEmail}>{menu.user.email}</span>
            </div>

            {['status', 'role'].map(group => {
              const items = actionsFor(menu.user).filter(k => ACTIONS[k].group === group)
              if (!items.length) return null
              return (
                <div key={group} className={styles.menuGroup} role="group" aria-label={GROUP_LABELS[group]}>
                  <div className={styles.menuGroupLabel}>{GROUP_LABELS[group]}</div>
                  {items.map(key => {
                    const a = ACTIONS[key]
                    const Icon = a.icon
                    return (
                      <button
                        key={key}
                        type="button"
                        role="menuitem"
                        className={cx(styles.menuItem, styles[`tone_${a.tone}`])}
                        onClick={() => pickAction(key)}
                      >
                        <Icon size={16} aria-hidden="true" />
                        {a.label}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={!!confirmAction}
        title={confirmMeta ? `${confirmMeta.label} ?` : ''}
        message={confirmMeta ? `${confirmWho} (${confirmAction.user.email}). ${confirmMeta.describe}` : ''}
        confirmLabel={confirmMeta?.confirmLabel}
        danger={confirmMeta?.danger}
        onConfirm={handleAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  )
}