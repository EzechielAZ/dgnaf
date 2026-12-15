// ========== VIDEO LIST — Minutes Afrignity ==========
// • Parcours quotidien (« quotidienne ») : liste de lignes ; si un parcours
//   séquentiel existe, une frise numérotée.
// • Permanentes / autres : grille adaptative.
// • Chargement : squelettes CSS natifs.
//
// ⚠️ Migration 2026-11-26 : les vidéos du parcours étaient typées
//    « hebdomadaire », elles sont maintenant « quotidienne ».
//    DAILY_TYPES tolère les deux pendant la transition.
//    Une fois la base et le formulaire admin propres, retirer 'hebdomadaire'.

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Check,
  LockSimple,
  FilmSlate,
  MagnifyingGlass,
  WarningCircle,
  CaretDown,
  Play,
  Clock,
  X,
} from '@phosphor-icons/react'
import VideoCard from './VideoCard'

const STATE_ICONS = {
  play: FilmSlate,
  search: MagnifyingGlass,
  error: WarningCircle,
}

// Types qui alimentent le « parcours » (section du haut).
// Le second est l'ancien type, gardé pour ne pas perdre de vidéos.
const DAILY_TYPES = ['quotidienne', 'hebdomadaire']

// ─── En-tête de section (titre + ligne + progression) ─────────────────────────
function SectionHeader({ id, title, progress }) {
  return (
    <div className="vl-head">
      <h2 id={id} className="vl-head-title">{title}</h2>
      <span className="vl-head-line" aria-hidden="true" />
      {progress && progress.total > 0 && (
        <div
          className="vl-progress"
          role="progressbar"
          aria-label="Vidéos regardées"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.done}
        >
          <span>
            {progress.done} sur {progress.total} vues
          </span>
          <span className="vl-progress-bar" aria-hidden="true">
            <span style={{ width: `${(progress.done / progress.total) * 100}%` }} />
          </span>
        </div>
      )}
    </div>
  )
}

// ─── Nœud de la frise ─────────────────────────────────────────────────────────
function RailNode({ index, state }) {
  return (
    <span className={`vl-node vl-node--${state}`} aria-hidden="true">
      {state === 'done' ? (
        <Check size={12} weight="bold" />
      ) : state === 'locked' ? (
        <LockSimple size={11} weight="bold" />
      ) : (
        index
      )}
    </span>
  )
}

// ─── États (vide / erreur) ────────────────────────────────────────────────────
function StateBox({ tone = 'neutral', icon = 'play', title, text, actions }) {
  const Icon = STATE_ICONS[icon] || FilmSlate
  return (
    <div className={`vl-state vl-state--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <span className="vl-state-icon">
        <Icon size={20} weight="bold" />
      </span>
      <h3 className="vl-state-title">{title}</h3>
      {text && <p className="vl-state-text">{text}</p>}
      {actions?.length > 0 && (
        <div className="vl-state-actions">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              className={`vl-btn vl-btn--${a.variant || 'secondary'}`}
              onClick={a.onClick}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Modal « vidéo verrouillée » ──────────────────────────────────────────────
function LockedModal({ info, onClose }) {
  const dialogRef = useRef(null)
  const primaryRef = useRef(null)

  useEffect(() => {
    const prevFocus = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    primaryRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prevFocus?.focus?.()
    }
  }, [onClose])

  // Le focus reste dans la boîte de dialogue
  const trapTab = (e) => {
    if (e.key !== 'Tab') return
    const items = dialogRef.current?.querySelectorAll('button, a[href]')
    if (!items?.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const { video, reason, label, remaining, next } = info
  const timer = reason === 'timer_pending'
  const nextLocked = !!(next?.sequence && !next.sequence.unlocked)
  const canGoNext = !timer && !!next && next.id !== video.id && !nextLocked

  return createPortal(
    <div
      className="vl-modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className="vl-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vl-modal-title"
        onKeyDown={trapTab}
      >
        <button type="button" className="vl-modal-x" aria-label="Fermer" onClick={onClose}>
          <X size={15} weight="bold" />
        </button>

        <span className="vl-modal-icon" aria-hidden="true">
          <LockSimple size={22} weight="bold" />
        </span>

        <h2 id="vl-modal-title" className="vl-modal-title">
          {timer ? 'Pas encore disponible' : 'Validez les précédentes d’abord'}
        </h2>
        <p className="vl-modal-text">
          {timer
            ? 'Cette vidéo n’est pas encore ouverte.'
            : `Terminez les vidéos qui la précèdent dans le parcours pour débloquer « ${video.titre} ».`}
        </p>

        {timer && label && (
          <span className="vl-modal-pill">
            <Clock size={13} weight="bold" aria-hidden="true" />
            {label}
          </span>
        )}
        {!timer && remaining > 0 && (
          <span className="vl-modal-pill">
            {remaining} vidéo{remaining > 1 ? 's' : ''} à valider avant celle-ci
          </span>
        )}

        {canGoNext && (
          <div className="vl-modal-next">
            <span className="vl-modal-next-label">À regarder maintenant</span>
            <span className="vl-modal-next-title">{next.titre}</span>
          </div>
        )}

        <div className="vl-modal-actions">
          {canGoNext ? (
            <>
              <Link
                ref={primaryRef}
                to={`/video-rewards/play/${next.id}`}
                className="vl-btn vl-btn--primary"
                onClick={onClose}
              >
                <Play size={12} weight="fill" aria-hidden="true" />
                Regarder la prochaine
              </Link>
              <button type="button" className="vl-btn vl-btn--secondary" onClick={onClose}>
                Fermer
              </button>
            </>
          ) : (
            <button ref={primaryRef} type="button" className="vl-btn vl-btn--primary" onClick={onClose}>
              Compris
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

// ─── Squelettes (même géométrie que les vraies cartes) ────────────────────────
function RowSkeleton() {
  return (
    <li className="vl-sk-row" aria-hidden="true">
      <div className="vl-sk-thumb vl-shimmer" />
      <div className="vl-sk-body">
        <div className="vl-sk-line vl-shimmer" style={{ width: '46%', height: 16 }} />
        <div className="vl-sk-line vl-shimmer" style={{ width: '82%', marginTop: 12 }} />
        <div className="vl-sk-line vl-shimmer" style={{ width: '58%' }} />
        <div className="vl-sk-btn vl-shimmer" />
      </div>
    </li>
  )
}

function GridSkeleton() {
  return (
    <li className="vl-sk-card" aria-hidden="true">
      <div className="vl-sk-thumb vl-shimmer" />
      <div className="vl-sk-body">
        <div className="vl-sk-line vl-shimmer" style={{ width: '78%', height: 14 }} />
        <div className="vl-sk-line vl-shimmer" style={{ width: '94%', marginTop: 10 }} />
        <div className="vl-sk-line vl-shimmer" style={{ width: '52%' }} />
      </div>
    </li>
  )
}

// ─── Tri des vidéos du parcours ───────────────────────────────────────────────
// Séquentiel si des positions existent (ordre du parcours : les vues restent
// à leur place), sinon tri historique (non vues d'abord, puis par date).
const compareDaily = (a, b) => {
  if (a.sequence_position != null && b.sequence_position != null) {
    return a.sequence_position - b.sequence_position
  }
  if (a.alreadyWatched === b.alreadyWatched) {
    return new Date(b.date_publication) - new Date(a.date_publication)
  }
  return a.alreadyWatched ? 1 : -1
}
const dailyOf = (list) => list.filter((v) => DAILY_TYPES.includes(v.type)).sort(compareDaily)

// ─── VideoList principal ──────────────────────────────────────────────────────
export default function VideoList({
  videos,
  allVideos,
  loading,
  error,
  sequenceConfig,
  view = 'hebdomadaire', // layout : « hebdomadaire » = liste, sinon grille
  tokens,
  empty,
  onRetry,
}) {
  const [showDone, setShowDone] = useState(false)
  const [lockInfo, setLockInfo] = useState(null)
  const closeLock = useCallback(() => setLockInfo(null), [])

  if (loading) {
    const isList = view === 'hebdomadaire'
    return (
      <>
        <style>{LIST_CSS}</style>
        <div role="status" aria-live="polite">
          <span className="vl-sr">Chargement des vidéos…</span>
          {isList ? (
            <ul className="vl-rows">
              {[0, 1, 2].map((i) => <RowSkeleton key={i} />)}
            </ul>
          ) : (
            <ul className="vl-grid">
              {Array.from({ length: 8 }, (_, i) => <GridSkeleton key={i} />)}
            </ul>
          )}
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <style>{LIST_CSS}</style>
        <StateBox
          tone="error"
          icon="error"
          title="Impossible de charger les vidéos"
          text={typeof error === 'string' ? error : 'Vérifiez votre connexion, puis réessayez.'}
          actions={onRetry ? [{ label: 'Réessayer', onClick: onRetry, variant: 'primary' }] : undefined}
        />
      </>
    )
  }

  if (!videos || videos.length === 0) {
    return (
      <>
        <style>{LIST_CSS}</style>
        <StateBox
          icon={empty?.icon || 'play'}
          title={empty?.title || 'Aucune vidéo pour le moment'}
          text={empty?.text}
          actions={empty?.actions}
        />
      </>
    )
  }

  // ── Parcours : ordre et verrous calculés sur la liste COMPLÈTE (et non sur le
  //    résultat d'une recherche, sinon une vidéo se « débloquerait » par filtrage).
  const fullDaily = dailyOf(allVideos ?? videos)
  const dailyVideos = dailyOf(videos)

  const hasSequence =
    fullDaily.some((v) => v.sequence_position != null) &&
    (sequenceConfig?.feature_enabled ?? true)

  const dailyTitle = hasSequence ? 'Parcours' : "Aujourd’hui"

  const isServerLocked = (v) => !!(v.sequence && !v.sequence.unlocked)
  // Prochaine = première vidéo non vue dans l'ordre du parcours
  const nextVideo = hasSequence ? fullDaily.find((v) => !v.alreadyWatched) : undefined
  const nextId = nextVideo?.id
  // Parcours actif : toute vidéo non vue qui n'est pas la prochaine est verrouillée
  const isOrderLocked = (v) => hasSequence && !v.alreadyWatched && v.id !== nextId
  const isLockedVideo = (v) => isServerLocked(v) || isOrderLocked(v)
  const orderIndex = new Map(fullDaily.map((v, i) => [v.id, i]))
  const watchedCount = fullDaily.filter((v) => v.alreadyWatched).length

  const permanentVideos = videos.filter((v) => v.type === 'permanente')
  const otherVideos = videos.filter(
    (v) => ![...DAILY_TYPES, 'permanente'].includes(v.type)
  )

  const sectionCount =
    (dailyVideos.length > 0 ? 1 : 0) +
    (permanentVideos.length > 0 ? 1 : 0) +
    (otherVideos.length > 0 ? 1 : 0)

  const rowState = (v) =>
    isLockedVideo(v) ? 'locked' : v.alreadyWatched ? 'done' : v.id === nextId ? 'next' : 'todo'

  // Vidéos déjà vues en tête du parcours : repliées pour ne pas perdre la position
  const searchingNow = !!tokens?.length
  let leadDone = 0
  if (hasSequence && !searchingNow) {
    while (leadDone < dailyVideos.length && dailyVideos[leadDone].alreadyWatched) leadDone++
  }
  const foldable = leadDone >= 2 && leadDone < dailyVideos.length
  const folded = foldable && !showDone
  const visibleDaily = folded ? dailyVideos.slice(leadDone) : dailyVideos

  const openLock = (payload) => {
    const idx = orderIndex.get(payload.video.id)
    const remaining =
      idx == null ? 0 : fullDaily.slice(0, idx).filter((v) => !v.alreadyWatched).length
    setLockInfo({ ...payload, remaining, next: nextVideo })
  }

  return (
    <>
      <style>{LIST_CSS}</style>
      <div className="vl-root">
        {/* ── Parcours / jour ── */}
        {dailyVideos.length > 0 && (
          <section className="vl-section" aria-labelledby="vl-daily">
            <SectionHeader
              id="vl-daily"
              title={dailyTitle}
              progress={{ done: watchedCount, total: fullDaily.length }}
            />
            <ol className={`vl-rows${hasSequence ? ' vl-rows--seq' : ''}`}>
              {foldable && (
                <li className="vl-row vl-row--fold" data-state="done">
                  <RailNode index={0} state="done" />
                  <button
                    type="button"
                    className="vl-fold"
                    aria-expanded={!folded}
                    onClick={() => setShowDone((v) => !v)}
                  >
                    <span>
                      {folded ? `${leadDone} vidéos terminées` : 'Masquer les vidéos terminées'}
                    </span>
                    <CaretDown size={14} weight="bold" aria-hidden="true" />
                  </button>
                </li>
              )}
              {visibleDaily.map((v, i) => (
                <li
                  key={v.id}
                  className="vl-row vl-reveal"
                  style={{ '--i': Math.min(i, 8) }}
                  data-state={rowState(v)}
                >
                  {hasSequence && (
                    <RailNode index={(orderIndex.get(v.id) ?? i) + 1} state={rowState(v)} />
                  )}
                  <VideoCard
                    video={v}
                    variant="row"
                    isNext={v.id === nextId}
                    forceLocked={isOrderLocked(v)}
                    onLockedClick={openLock}
                    tokens={tokens}
                  />
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ── Permanentes ── */}
        {permanentVideos.length > 0 && (
          <section
            className="vl-section"
            aria-label={sectionCount > 1 ? undefined : 'Permanentes'}
            aria-labelledby={sectionCount > 1 ? 'vl-permanent' : undefined}
          >
            {sectionCount > 1 && <SectionHeader id="vl-permanent" title="Permanentes" />}
            <ul className="vl-grid">
              {permanentVideos.map((v, i) => (
                <li key={v.id} className="vl-reveal" style={{ '--i': Math.min(i, 8) }}>
                  <VideoCard video={v} tokens={tokens} onLockedClick={openLock} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Autres ── */}
        {otherVideos.length > 0 && (
          <section className="vl-section" aria-labelledby="vl-other">
            <SectionHeader id="vl-other" title="Autres" />
            <ul className="vl-grid">
              {otherVideos.map((v, i) => (
                <li key={v.id} className="vl-reveal" style={{ '--i': Math.min(i, 8) }}>
                  <VideoCard video={v} showType tokens={tokens} onLockedClick={openLock} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {lockInfo && <LockedModal info={lockInfo} onClose={closeLock} />}
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const LIST_CSS = `
  .vl-root {
    display: flex;
    flex-direction: column;
    gap: 44px;
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
  }

  .vl-section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .vl-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  /* ── En-tête de section : titre · ligne · progression ── */
  .vl-head {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 24px;
  }
  .vl-head-title {
    margin: 0;
    font-size: 15px;
    font-weight: 650;
    letter-spacing: -0.012em;
    color: var(--vx-ink, #0A0A0A);
    white-space: nowrap;
  }
  .vl-head-line {
    flex: 1;
    height: 1px;
    background: var(--vx-line, #E4E4E7);
  }

  .vl-progress {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 12.5px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: var(--vx-text-2, #52525B);
    white-space: nowrap;
  }
  .vl-progress-bar {
    position: relative;
    width: 72px;
    height: 4px;
    background: var(--vx-line, #E4E4E7);
    border-radius: 9999px;
    overflow: hidden;
  }
  .vl-progress-bar > span {
    position: absolute;
    inset: 0 auto 0 0;
    background: var(--vx-green, #14472F);
    border-radius: inherit;
    transition: width 500ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1));
  }

  /* ── Lignes (parcours) ── */
  .vl-rows {
    --vl-gap: 14px;
    --vl-node: 22px;
    --vl-node-top: 22px;
    --vl-next-top: 22px;
    --vl-line-gap: 5px;
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--vl-gap);
  }
  .vl-row { position: relative; }

  .vl-rows--seq .vl-row {
    display: grid;
    grid-template-columns: var(--vl-node) minmax(0, 1fr);
    column-gap: 12px;
  }

  /* Frise : nœuds pleins, couleurs opaques, aucun halo */
  .vl-node {
    align-self: start;
    margin-top: var(--vl-node-top);
    width: var(--vl-node);
    height: var(--vl-node);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #FFFFFF;
    border: 1.5px solid var(--vx-line-2, #D4D4D8);
    font-size: 11px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    color: var(--vx-text-2, #52525B);
    line-height: 1;
    z-index: 1;
  }
  .vl-node--next {
    background: var(--vx-ink, #0A0A0A);
    border-color: var(--vx-ink, #0A0A0A);
    color: #FFFFFF;
  }
  .vl-node--done {
    background: var(--vx-green, #14472F);
    border-color: var(--vx-green, #14472F);
    color: #FFFFFF;
  }
  .vl-node--locked {
    background: var(--vx-fill, #F4F4F5);
    border-color: var(--vx-line, #E4E4E7);
    color: var(--vx-text-3, #A1A1AA);
  }

  .vl-rows--seq .vl-row:not(:last-child)::before {
    content: '';
    position: absolute;
    left: calc(var(--vl-node) / 2 - 0.75px);
    top: calc(var(--vl-node-top) + var(--vl-node) + var(--vl-line-gap));
    bottom: calc(-1 * (var(--vl-gap) + var(--vl-next-top) - var(--vl-line-gap)));
    width: 1.5px;
    background: var(--vx-line, #E4E4E7);
    pointer-events: none;
  }
  .vl-rows--seq .vl-row[data-state='done']:not(:last-child)::before {
    background: var(--vx-green, #14472F);
  }

  /* ── Grille adaptative ── */
  .vl-grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(264px, 1fr));
    gap: 20px;
  }
  .vl-grid > li { min-width: 0; }

  /* Apparition à l'arrivée du contenu : opacité uniquement */
  @keyframes vl-in { from { opacity: 0; } to { opacity: 1; } }
  .vl-reveal {
    animation: vl-in 260ms ease-out both;
    animation-delay: calc(var(--i, 0) * 32ms);
  }

  /* ── États ── */
  .vl-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 72px 24px;
    background: var(--vx-card, #FFFFFF);
    border: 1px dashed var(--vx-line-2, #D4D4D8);
    border-radius: 16px;
    text-align: center;
  }
  .vl-state-icon {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    background: var(--vx-ink, #0A0A0A);
    border: 1px solid #27272A;
    border-radius: 12px;
    color: #FFFFFF;
  }
  .vl-state-title {
    margin: 0;
    font-size: 16px;
    font-weight: 650;
    letter-spacing: -0.014em;
    color: var(--vx-ink, #0A0A0A);
  }
  .vl-state-text {
    margin: 6px 0 0;
    max-width: 44ch;
    font-size: 14px;
    line-height: 1.55;
    color: var(--vx-text-2, #52525B);
  }
  .vl-state-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 22px;
  }
  .vl-btn {
    height: 38px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 10px;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.005em;
    cursor: pointer;
    transition: background 150ms, border-color 150ms, transform 120ms;
  }
  .vl-btn:active { transform: scale(0.97); }
  .vl-btn:focus-visible {
    outline: 2px solid var(--vx-ink, #0A0A0A);
    outline-offset: 2px;
  }
  .vl-btn--primary { background: var(--vx-ink, #0A0A0A); color: #FFFFFF; }
  .vl-btn--primary:hover { background: #27272A; }
  .vl-btn--secondary {
    background: var(--vx-card, #FFFFFF);
    border-color: var(--vx-line, #E4E4E7);
    color: var(--vx-ink, #0A0A0A);
  }
  .vl-btn--secondary:hover {
    background: var(--vx-fill, #F4F4F5);
    border-color: var(--vx-line-2, #D4D4D8);
  }

  /* ── Squelettes ── */
  @keyframes vl-shimmer {
    0%   { background-position: 100% 0; }
    100% { background-position: -100% 0; }
  }
  .vl-shimmer {
    background: linear-gradient(90deg, #EFEFF1 30%, #F8F8F9 50%, #EFEFF1 70%);
    background-size: 200% 100%;
    animation: vl-shimmer 1.5s linear infinite;
  }

  .vl-sk-row,
  .vl-sk-card {
    list-style: none;
    display: flex;
    padding: 6px;
    background: var(--vx-card, #FFFFFF);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 16px;
  }
  .vl-sk-card { flex-direction: column; }
  .vl-sk-row { padding: 8px; border-radius: 18px; }

  .vl-sk-thumb {
    flex-shrink: 0;
    aspect-ratio: 16 / 9;
    border-radius: 9px;
  }
  .vl-sk-row .vl-sk-thumb {
    flex: 0 0 clamp(220px, 27%, 300px);
    align-self: flex-start;
  }
  .vl-sk-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 10px 10px;
  }
  .vl-sk-row .vl-sk-body { padding: 14px 18px 10px 20px; }
  .vl-sk-line { height: 11px; border-radius: 6px; }
  .vl-sk-btn {
    width: 92px;
    height: 34px;
    margin-top: auto;
    margin-left: auto;
    border-radius: 10px;
  }

  /* ── Ligne « N vidéos terminées » (vues repliées) ── */
  .vl-row--fold { --vl-node-top: 11px; }
  .vl-fold {
    width: 100%;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 0 14px;
    background: var(--vx-card, #FFFFFF);
    border: 1px dashed var(--vx-line-2, #D4D4D8);
    border-radius: 12px;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--vx-ink, #0A0A0A);
    cursor: pointer;
    transition: background 140ms, border-color 140ms;
  }
  .vl-fold:hover { background: var(--vx-fill, #F4F4F5); border-color: var(--vx-text-3, #A1A1AA); }
  .vl-fold:focus-visible { outline: 2px solid var(--vx-ink, #0A0A0A); outline-offset: 2px; }
  .vl-fold svg { flex-shrink: 0; color: var(--vx-text-2, #52525B); transition: transform 200ms; }
  .vl-fold[aria-expanded='true'] svg { transform: rotate(180deg); }

  /* ── Modal « vidéo verrouillée » ── */
  @keyframes vl-modal-in {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to   { opacity: 1; transform: none; }
  }
  .vl-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(10, 10, 10, 0.5);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    animation: vl-in 160ms ease-out both;
  }
  .vl-modal {
    position: relative;
    width: min(100%, 400px);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 30px 24px 20px;
    background: #FFFFFF;
    border-radius: 20px;
    box-shadow: 0 28px 70px -24px rgba(10, 10, 10, 0.5);
    text-align: center;
    color: var(--vx-ink, #0A0A0A);
    animation: vl-modal-in 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .vl-modal-x {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 0;
    border-radius: 9px;
    color: var(--vx-text-2, #52525B);
    cursor: pointer;
  }
  .vl-modal-x:hover { background: var(--vx-fill, #F4F4F5); color: var(--vx-ink, #0A0A0A); }
  .vl-modal-x:focus-visible { outline: 2px solid var(--vx-ink, #0A0A0A); outline-offset: 1px; }
  .vl-modal-icon {
    width: 48px;
    height: 48px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    background: var(--vx-ink, #0A0A0A);
    border: 1px solid #27272A;
    border-radius: 14px;
    color: #FFFFFF;
  }
  .vl-modal-title { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -0.02em; text-wrap: balance; }
  .vl-modal-text {
    margin: 8px 0 0;
    max-width: 36ch;
    font-size: 14px;
    line-height: 1.55;
    color: var(--vx-text-2, #52525B);
  }
  .vl-modal-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    margin-top: 14px;
    padding: 0 11px;
    background: var(--vx-fill, #F4F4F5);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .vl-modal-next {
    width: 100%;
    margin-top: 18px;
    padding: 10px 14px;
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 12px;
    text-align: left;
  }
  .vl-modal-next-label { display: block; font-size: 12px; font-weight: 500; color: var(--vx-text-2, #52525B); }
  .vl-modal-next-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-top: 2px;
    font-size: 14.5px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.01em;
  }
  .vl-modal-actions { width: 100%; display: flex; flex-direction: column; gap: 8px; margin-top: 20px; }
  .vl-modal .vl-btn {
    width: 100%;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-decoration: none;
  }

  @media (max-width: 560px) {
    .vl-modal-backdrop { align-items: flex-end; padding: 0; }
    .vl-modal {
      width: 100%;
      padding-bottom: max(20px, env(safe-area-inset-bottom));
      border-radius: 20px 20px 0 0;
    }
  }

  /* ── Responsive ── */
  @media (max-width: 640px) {
    .vl-root { gap: 36px; }
    .vl-rows { --vl-node: 20px; --vl-node-top: 14px; --vl-next-top: 14px; --vl-gap: 14px; }
    .vl-rows--seq .vl-row { column-gap: 10px; }
    .vl-grid { gap: 14px; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
    .vl-sk-row { flex-direction: column; }
    .vl-sk-row .vl-sk-thumb { flex: none; width: 100%; align-self: stretch; }
    .vl-progress-bar { display: none; }
    .vl-state { padding: 56px 20px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .vl-reveal,
    .vl-modal,
    .vl-modal-backdrop { animation: none; }
    .vl-shimmer { animation: none; }
    .vl-progress-bar > span { transition: none; }
  }
`