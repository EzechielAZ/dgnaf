import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { toast } from 'sonner'
import {
  Mail,
  UserPlus,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCw,
  Ban,
  Search,
  Users,
  Trash2,
  MoreVertical,
  Send,
} from 'lucide-react'
import { useAdminAmbassadors } from '../hooks/useAdminAmbassadors'
import ConfirmDialog from '../components/ConfirmDialog'
import styles from './AdminAmbassadors.module.css'

/* ─────────────────────────────────────────────────────────────
   Configuration
   ───────────────────────────────────────────────────────────── */

const STATUS_META = {
  pending:   { label: 'En attente', cls: 'statusPending',   icon: Clock },
  accepted:  { label: 'Acceptée',   cls: 'statusAccepted',  icon: CheckCircle2 },
  expired:   { label: 'Expirée',    cls: 'statusExpired',   icon: XCircle },
  cancelled: { label: 'Révoquée',   cls: 'statusCancelled', icon: Ban },
}

const STATUS_FILTERS = [
  { value: '', label: 'Toutes' },
  { value: 'pending', label: 'En attente' },
  { value: 'accepted', label: 'Acceptées' },
  { value: 'expired', label: 'Expirées' },
  { value: 'cancelled', label: 'Révoquées' },
]

const MOBILE_MAX = 720
const MENU_WIDTH = 240
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const cx = (...c) => c.filter(Boolean).join(' ')

const fmtDate = d => {
  if (!d) return '—'
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* Actions disponibles selon l'état de l'invitation. */
function actionsFor(inv) {
  const out = []
  if (inv.status !== 'accepted') out.push('resend')
  if (inv.status === 'pending') out.push('revoke')
  if (inv.status !== 'accepted') out.push('delete')
  return out
}

const ACTION_META = {
  resend: { label: 'Renvoyer l’invitation', icon: RotateCw, tone: 'neutral' },
  revoke: { label: 'Révoquer', icon: Ban, tone: 'warn' },
  delete: { label: 'Supprimer définitivement', icon: Trash2, tone: 'danger' },
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending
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

export default function AdminAmbassadors() {
  const {
    ambassadors, invitations, loading, error,
    invite, revoke, resend, remove,
  } = useAdminAmbassadors()

  const [view, setView] = useState('invitations')   // 'invitations' | 'active'
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [inviting, setInviting] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [menu, setMenu] = useState(null)             // { inv, sheet, style }

  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  const list = invitations || []
  const actives = ambassadors || []

  /* ── Invitation ── */
  const handleInvite = async e => {
    e.preventDefault()
    const value = email.trim()
    if (!value) return
    if (!EMAIL_RE.test(value)) {
      setEmailError('Saisissez une adresse email valide.')
      return
    }
    setInviting(true)
    const r = await invite(value)
    setInviting(false)
    if (!r?.success) {
      setEmailError(r?.error || 'Impossible d’envoyer l’invitation.')
      toast.error(r?.error || 'Impossible d’envoyer l’invitation.')
      return
    }
    toast.success(`Invitation envoyée à ${value}`)
    setEmail('')
    setEmailError('')
    setView('invitations')
  }

  /* ── Actions sur une invitation ── */
  const runAction = async (type, inv) => {
    if (type === 'delete') { setConfirmDelete(inv); return }
    setBusyId(inv.id)
    const r = type === 'revoke' ? await revoke(inv.id) : await resend(inv)
    setBusyId(null)
    if (r?.success) {
      toast.success(type === 'revoke' ? 'Invitation révoquée' : `Nouvelle invitation envoyée à ${inv.email}`)
    } else {
      toast.error(r?.error || 'Une erreur est survenue')
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    const { id, email: target } = confirmDelete
    setConfirmDelete(null)
    setBusyId(id)
    const r = await remove(id)
    setBusyId(null)
    if (r?.success) toast.success(`Invitation pour ${target} supprimée`)
    else toast.error(r?.error || 'Suppression impossible')
  }

  /* ── Menu d'actions ── */
  const closeMenu = useCallback((restoreFocus = true) => {
    setMenu(null)
    if (restoreFocus) triggerRef.current?.focus?.()
  }, [])

  const openMenu = (e, inv) => {
    if (menu?.inv.id === inv.id) { closeMenu(); return }
    triggerRef.current = e.currentTarget
    const r = e.currentTarget.getBoundingClientRect()
    const sheet = window.innerWidth <= MOBILE_MAX
    let style
    if (!sheet) {
      const left = Math.min(Math.max(8, r.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 8)
      const estimatedHeight = 70 + actionsFor(inv).length * 40
      const fitsBelow = r.bottom + 6 + estimatedHeight <= window.innerHeight
      style = fitsBelow
        ? { top: r.bottom + 6, left }
        : { bottom: window.innerHeight - r.top + 6, left }
    }
    setMenu({ inv, sheet, style })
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
    const inv = menu.inv
    closeMenu(false)
    runAction(type, inv)
  }

  /* ── Données dérivées ── */
  const q = search.trim().toLowerCase()

  const counts = useMemo(() => {
    const c = { '': list.length, pending: 0, accepted: 0, expired: 0, cancelled: 0 }
    list.forEach(i => { if (c[i.status] !== undefined) c[i.status] += 1 })
    return c
  }, [list])

  const filteredInvitations = useMemo(() => {
    let out = list
    if (filterStatus) out = out.filter(i => i.status === filterStatus)
    if (q) out = out.filter(i => (i.email || '').toLowerCase().includes(q))
    return out
  }, [list, filterStatus, q])

  const filteredActives = useMemo(() => {
    if (!q) return actives
    return actives.filter(a =>
      (a.email || '').toLowerCase().includes(q) ||
      (a.nom_complet || '').toLowerCase().includes(q),
    )
  }, [actives, q])

  const switchView = v => { setView(v); setSearch(''); closeMenu(false) }
  const isInv = view === 'invitations'
  const hasFilter = Boolean(q || (isInv && filterStatus))
  const resetFilters = () => { setSearch(''); setFilterStatus('') }
  const showSkeleton = loading && (isInv ? list.length === 0 : actives.length === 0)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Ambassadeurs</h1>
        <p className={styles.subtitle}>Invitez de nouveaux ambassadeurs et suivez votre réseau.</p>
      </header>

      {/* ── Invitation ── */}
      <section className={styles.inviteCard}>
        <div className={styles.inviteIntro}>
          <span className={styles.inviteIcon} aria-hidden="true">
            <UserPlus size={18} strokeWidth={2} />
          </span>
          <div>
            <h2 className={styles.inviteTitle}>Inviter un ambassadeur</h2>
            <p className={styles.inviteDesc}>
              Il recevra un email et sera promu ambassadeur automatiquement à son inscription.
            </p>
          </div>
        </div>

        <form onSubmit={handleInvite} className={styles.inviteForm} noValidate>
          <div className={styles.inviteField}>
            <div className={styles.inputWrap}>
              <Mail size={16} strokeWidth={2} className={styles.inputIcon} aria-hidden="true" />
              <input
                type="email"
                inputMode="email"
                autoComplete="off"
                placeholder="email@exemple.com"
                aria-label="Adresse email de l’invité"
                aria-invalid={emailError ? 'true' : undefined}
                value={email}
                onChange={e => { setEmail(e.target.value); if (emailError) setEmailError('') }}
                className={cx(styles.input, emailError && styles.inputError)}
                disabled={inviting}
              />
            </div>
            {emailError && <p className={styles.fieldError} role="alert">{emailError}</p>}
          </div>
          <button type="submit" className={styles.btnInvite} disabled={inviting || !email.trim()}>
            {inviting ? <span className={styles.spinner} /> : <Send size={15} aria-hidden="true" />}
            {inviting ? 'Envoi…' : 'Envoyer l’invitation'}
          </button>
        </form>
      </section>

      {/* ── Vues : invitations / actifs ── */}
      <div className={styles.viewBar}>
        <div className={styles.viewTabs} role="tablist" aria-label="Section">
          <button
            type="button"
            role="tab"
            aria-selected={isInv}
            className={cx(styles.viewTab, isInv && styles.viewTabActive)}
            onClick={() => switchView('invitations')}
          >
            Invitations
            <span className={styles.viewCount}>{list.length}</span>
            {counts.pending > 0 && (
              <span className={styles.pendingDot} title={`${counts.pending} en attente`}>
                {counts.pending}
              </span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isInv}
            className={cx(styles.viewTab, !isInv && styles.viewTabActive)}
            onClick={() => switchView('active')}
          >
            Ambassadeurs actifs
            <span className={styles.viewCount}>{actives.length}</span>
          </button>
        </div>

        <div className={styles.searchWrap}>
          <Search size={15} strokeWidth={2} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isInv ? 'Rechercher par email…' : 'Rechercher un nom, un email…'}
            aria-label="Rechercher"
            className={styles.searchInput}
          />
        </div>
      </div>

      {isInv && list.length > 0 && (
        <div className={styles.chips} role="group" aria-label="Filtrer par statut">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value || 'all'}
              type="button"
              aria-pressed={filterStatus === f.value}
              onClick={() => setFilterStatus(f.value)}
              className={cx(styles.chip, filterStatus === f.value && styles.chipActive)}
            >
              {f.label}
              <span className={styles.chipCount}>{counts[f.value] ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      {error && <div className={styles.stateError} role="alert">{error}</div>}

      {showSkeleton && (
        <div className={styles.card} aria-busy="true">
          {[0, 1, 2, 3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      )}

      {/* ── Vide ── */}
      {!loading && !error && isInv && list.length === 0 && (
        <div className={styles.emptyState}>
          <Mail size={28} strokeWidth={1.6} className={styles.emptyIcon} aria-hidden="true" />
          <p className={styles.emptyTitle}>Aucune invitation pour le moment</p>
          <p className={styles.emptyDesc}>Envoyez votre première invitation ci-dessus.</p>
        </div>
      )}

      {!loading && !error && !isInv && actives.length === 0 && (
        <div className={styles.emptyState}>
          <Users size={28} strokeWidth={1.6} className={styles.emptyIcon} aria-hidden="true" />
          <p className={styles.emptyTitle}>Aucun ambassadeur actif</p>
          <p className={styles.emptyDesc}>Les invitations acceptées apparaîtront ici.</p>
        </div>
      )}

      {!loading && !error && hasFilter &&
        ((isInv && list.length > 0 && filteredInvitations.length === 0) ||
         (!isInv && actives.length > 0 && filteredActives.length === 0)) && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>
            Aucun résultat{q && ` pour « ${search.trim()} »`}
          </p>
          <button type="button" className={styles.linkBtn} onClick={resetFilters}>
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {/* ── Liste des invitations ── */}
      {isInv && filteredInvitations.length > 0 && (
        <div className={styles.card}>
          <div className={cx(styles.head, styles.gridInv)} aria-hidden="true">
            <span>Email</span>
            <span>Statut</span>
            <span>Envoyée le</span>
            <span />
          </div>
          <ul className={styles.list}>
            {filteredInvitations.map(inv => {
              const isBusy = busyId === inv.id
              const isOpen = menu?.inv.id === inv.id
              const acts = actionsFor(inv)
              return (
                <li key={inv.id} className={cx(styles.row, styles.gridInv, isBusy && styles.rowBusy)}>
                  <div className={styles.cellMain}>
                    <span className={styles.avatar} aria-hidden="true">
                      {(inv.email || 'A').charAt(0).toUpperCase()}
                    </span>
                    <span className={styles.mainName}>{inv.email}</span>
                  </div>
                  <div className={styles.cellStatus}><StatusBadge status={inv.status} /></div>
                  <div className={styles.cellDate}>{fmtDate(inv.created_at)}</div>
                  <div className={styles.cellAction}>
                    {acts.length === 0 ? (
                      <span className={styles.noAction} title="Aucune action disponible">—</span>
                    ) : (
                      <button
                        type="button"
                        className={cx(styles.kebab, isOpen && styles.kebabOpen)}
                        aria-label={`Actions pour ${inv.email}`}
                        aria-haspopup="menu"
                        aria-expanded={isOpen}
                        disabled={isBusy}
                        onClick={e => openMenu(e, inv)}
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

      {/* ── Liste des ambassadeurs actifs ── */}
      {!isInv && filteredActives.length > 0 && (
        <div className={styles.card}>
          <div className={cx(styles.head, styles.gridAmb)} aria-hidden="true">
            <span>Ambassadeur</span>
            <span>Inscrit le</span>
          </div>
          <ul className={styles.list}>
            {filteredActives.map(a => (
              <li key={a.id} className={cx(styles.row, styles.gridAmb)}>
                <div className={styles.cellMain}>
                  <span className={styles.avatar} aria-hidden="true">
                    {(a.nom_complet || a.email || 'A').charAt(0).toUpperCase()}
                  </span>
                  <div className={styles.mainText}>
                    <div className={styles.mainName}>{a.nom_complet || 'Sans nom'}</div>
                    <div className={styles.mainSub}>{a.email}</div>
                  </div>
                </div>
                <div className={styles.cellDate}>{fmtDate(a.date_inscription)}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Menu d'actions ── */}
      {menu && (
        <>
          <div
            className={cx(styles.backdrop, menu.sheet && styles.backdropSheet)}
            onClick={() => closeMenu()}
          />
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Actions pour ${menu.inv.email}`}
            className={cx(styles.menu, menu.sheet && styles.menuSheet)}
            style={menu.style}
            onKeyDown={onMenuKeyDown}
          >
            <div className={styles.menuHead}>
              <span className={styles.menuHeadName}>{menu.inv.email}</span>
              <span className={styles.menuHeadSub}>
                {(STATUS_META[menu.inv.status] || STATUS_META.pending).label} · envoyée le {fmtDate(menu.inv.created_at)}
              </span>
            </div>
            {actionsFor(menu.inv).map(key => {
              const a = ACTION_META[key]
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
        </>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        title="Supprimer définitivement cette invitation ?"
        message={
          confirmDelete
            ? `L’invitation pour ${confirmDelete.email} sera retirée de la base. Cette action est irréversible.`
            : ''
        }
        confirmLabel="Supprimer"
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}