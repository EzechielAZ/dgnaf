// ========== VIDEO CARD — Minutes Afrignity ==========
// Deux variantes :
//   • "grid" : carte verticale (bibliothèque permanente)
//   • "row"  : carte horizontale (parcours / vidéos de la semaine)
// Toute la carte est cliquable via un lien étiré sur le titre (vrai <a> :
// clic molette, ouverture dans un nouvel onglet, lecteurs d'écran).

import { memo, useEffect, useInsertionEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Play,
  CheckCircle,
  LockSimple,
  Clock,
  ArrowCounterClockwise,
  CalendarCheck,
  Infinity as InfinityIcon,
  Package,
  Megaphone,
} from '@phosphor-icons/react'
import { splitByMatches } from '../utils/videoSearch'

// ── Type de vidéo (affiché seulement si showType) ───────────────────────────
const TYPE_CONFIG = {
  permanente: { label: 'Permanente', Icon: InfinityIcon },
  hebdomadaire: { label: 'Cette semaine', Icon: CalendarCheck },
  presentation_produit: { label: 'Produit', Icon: Package },
  marketing_affilie: { label: 'Marketing', Icon: Megaphone },
}
const DEFAULT_CFG = { label: 'Vidéo', Icon: Play }

// ── Formats ─────────────────────────────────────────────────────────────────
function formatExpiry(dateStr) {
  if (!dateStr) return null
  const diff = new Date(dateStr) - new Date()
  if (diff <= 0) return null
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  if (days > 2) {
    return {
      text: `Expire le ${new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`,
      urgent: false,
    }
  }
  if (days >= 1) return { text: `Expire dans ${days} j ${hours} h`, urgent: true }
  return { text: `Expire dans ${hours} h`, urgent: true }
}

function formatCountdown(unlocksAt) {
  if (!unlocksAt) return null
  const diff = new Date(unlocksAt) - new Date()
  if (diff <= 0) return 'Disponible'
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  if (days > 0) return `Débloque dans ${days} j ${hours} h`
  return `Débloque dans ${hours} h`
}

// ── Surlignage des correspondances de recherche ─────────────────────────────
function Highlight({ text, tokens }) {
  if (!tokens?.length) return text
  return (
    <>
      {splitByMatches(text, tokens).map((seg, i) =>
        seg.hit ? <mark key={i} className="vc-mark">{seg.text}</mark> : seg.text
      )}
    </>
  )
}

// ── Injection unique des styles (au lieu d'un <style> par carte) ────────────
const STYLE_ID = 'vc-card-styles'
function ensureStyles() {
  if (typeof document === 'undefined') return
  let el = document.getElementById(STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  if (el.textContent !== CSS) el.textContent = CSS
}

// ── Component ───────────────────────────────────────────────────────────────
function VideoCard({
  video,
  variant = 'grid',
  isNext = false,
  showType = false,
  tokens,
  forceLocked = false,
  onLockedClick,
}) {
  useInsertionEffect(() => {
    ensureStyles()
  }, [])

  const [imgError, setImgError] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)
  const imgRef = useRef(null)

  // Image déjà en cache : onLoad peut ne jamais se déclencher
  useEffect(() => {
    const el = imgRef.current
    if (el?.complete && el.naturalWidth > 0) setImgLoaded(true)
  }, [])

  const cfg = TYPE_CONFIG[video.type] || DEFAULT_CFG
  const TypeIcon = cfg.Icon
  const watched = !!video.alreadyWatched

  const seq = video.sequence
  // Verrouillée par le serveur (seq) ou par le parcours (forceLocked : non vue et pas la prochaine)
  const isLocked = forceLocked || !!(seq && !seq.unlocked)
  const isTimerPending = !forceLocked && isLocked && seq?.reason === 'timer_pending'
  const isOrderBlocked = forceLocked || (isLocked && seq?.reason === 'previous_not_watched')
  const lockReason = isTimerPending ? 'timer_pending' : 'previous_not_watched'
  const lockLabel = isTimerPending
    ? formatCountdown(seq.unlocks_at) || 'Verrouillée'
    : isOrderBlocked
      ? 'Précédente requise'
      : 'Verrouillée'

  const expiry =
    video.type === 'hebdomadaire' && video.date_expiration
      ? formatExpiry(video.date_expiration)
      : null

  const showImage = !!video.thumbnail_url && !imgError
  const isRow = variant === 'row'
  const to = `/video-rewards/play/${video.id}`

  const classes = [
    'vc-card',
    `vc-card--${variant}`,
    isLocked ? 'vc-card--locked' : 'vc-card--interactive',
    watched ? 'vc-card--watched' : '',
    isNext && !isLocked ? 'vc-card--next' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const titleNode = <Highlight text={video.titre} tokens={tokens} />

  return (
    <article className={classes}>
      {/* ══ THUMBNAIL ══ */}
      <div className="vc-thumb">
        {showImage ? (
          <img
            ref={imgRef}
            src={video.thumbnail_url}
            alt=""
            className={`vc-thumb-img${imgLoaded ? ' vc-thumb-img--loaded' : ''}`}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="vc-thumb-placeholder" aria-hidden="true">
            <span className="vc-thumb-ph-box">
              <Play size={16} weight="fill" />
            </span>
          </div>
        )}

        {/* Pastilles d'état (haut-gauche) */}
        {(isNext && !isLocked) || (watched && !isLocked) || showType ? (
          <div className="vc-chips">
            {isNext && !isLocked && !watched && (
              <span className="vc-chip vc-chip--next">
                <Play size={10} weight="fill" />
                Prochaine
              </span>
            )}
            {watched && !isLocked && (
              <span className="vc-chip vc-chip--seen">
                <CheckCircle size={13} weight="fill" />
                Vue
              </span>
            )}
            {showType && (
              <span className="vc-chip vc-chip--type">
                <TypeIcon size={12} weight="bold" />
                {cfg.label}
              </span>
            )}
          </div>
        ) : null}

        {/* Lecture au survol (appareils à souris uniquement) */}
        {!isLocked && (
          <div className="vc-play" aria-hidden="true">
            <Play size={17} weight="fill" />
          </div>
        )}

        {/* Verrou (bas-gauche) */}
        {isLocked && (
          <span className="vc-chip vc-chip--lock">
            <LockSimple size={12} weight="bold" />
            {lockLabel}
          </span>
        )}

        {/* Durée (bas-droite) */}
        {video.duree && <span className="vc-duration">{video.duree}</span>}
      </div>

      {/* ══ BODY ══ */}
      <div className="vc-body">
        <div className="vc-main">
          <h3 className="vc-title">
            {isLocked ? (
              <button
                type="button"
                className="vc-link vc-link--lock"
                aria-haspopup="dialog"
                onClick={() => onLockedClick?.({ video, reason: lockReason, label: lockLabel })}
              >
                {titleNode}
              </button>
            ) : (
              <Link to={to} className="vc-link">
                {titleNode}
              </Link>
            )}
          </h3>

          {video.description && (
            <p className="vc-desc">
              <Highlight text={video.description} tokens={tokens} />
            </p>
          )}
        </div>

        {(expiry || (isRow && !isLocked)) && (
          <div className="vc-foot">
            {expiry ? (
              <span className={`vc-expiry${expiry.urgent ? ' vc-expiry--urgent' : ''}`}>
                <Clock size={13} weight="bold" />
                {expiry.text}
              </span>
            ) : (
              <span />
            )}

            {isRow && !isLocked && (
              <span
                className={`vc-cta ${
                  watched ? 'vc-cta--ghost' : isNext ? 'vc-cta--primary' : 'vc-cta--secondary'
                }`}
                aria-hidden="true"
              >
                {watched ? (
                  <>
                    <ArrowCounterClockwise size={13} weight="bold" />
                    Revoir
                  </>
                ) : (
                  <>
                    <Play size={11} weight="fill" />
                    Regarder
                  </>
                )}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default memo(VideoCard)

// ─── CSS ──────────────────────────────────────────────────────────────────────
// Rayons imbriqués : rayon intérieur = rayon extérieur − marge − bordure.
const CSS = `
  .vc-card {
    --vc-pad: 6px;
    --vc-r: 16px;
    --vc-ri: calc(var(--vc-r) - var(--vc-pad) - 1px);
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: var(--vc-pad);
    background: var(--vx-card, #FFFFFF);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: var(--vc-r);
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-variant-numeric: tabular-nums;
    transition:
      border-color 180ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1)),
      box-shadow 180ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1));
  }
  .vc-card--row { --vc-pad: 8px; --vc-r: 18px; flex-direction: row; }

  .vc-card--locked { cursor: pointer; }
  .vc-card--locked .vc-thumb { filter: grayscale(1); opacity: 0.85; }

  /* « Prochaine vidéo » : simple trait noir, sans halo */
  .vc-card--next { border-color: var(--vx-ink, #0A0A0A); }

  @media (hover: hover) {
    .vc-card--interactive:hover {
      border-color: var(--vx-line-2, #D4D4D8);
      box-shadow: 0 14px 30px -18px rgba(10, 10, 10, 0.28);
    }
    .vc-card--next.vc-card--interactive:hover { border-color: var(--vx-ink, #0A0A0A); }
    .vc-card--interactive:hover .vc-thumb-img { transform: scale(1.035); }
    .vc-card--interactive:hover .vc-play {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
    .vc-card--interactive:hover .vc-cta--secondary {
      background: var(--vx-fill, #F4F4F5);
      border-color: var(--vx-line-2, #D4D4D8);
    }
    .vc-card--interactive:hover .vc-cta--primary { background: #27272A; }
    .vc-card--interactive:hover .vc-cta--ghost { color: var(--vx-ink, #0A0A0A); }
  }

  /* ── Lien étiré : toute la carte est cliquable ── */
  .vc-link {
    color: inherit;
    text-decoration: none;
    outline: none;
  }
  .vc-link::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 3;
    border-radius: var(--vc-r);
  }
  .vc-link--lock {
    padding: 0;
    margin: 0;
    background: none;
    border: 0;
    font: inherit;
    letter-spacing: inherit;
    text-align: left;
    cursor: pointer;
  }
  .vc-link:focus-visible::after {
    outline: 2px solid var(--vx-ink, #0A0A0A);
    outline-offset: 2px;
  }

  /* ── Thumbnail ── */
  .vc-thumb {
    position: relative;
    flex-shrink: 0;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    isolation: isolate;
    border-radius: var(--vc-ri);
  }
  .vc-card--row .vc-thumb {
    flex: 0 0 clamp(220px, 27%, 300px);
    align-self: flex-start;
  }
  .vc-thumb::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px rgba(10, 10, 10, 0.08);
    pointer-events: none;
    z-index: 1;
  }

  .vc-thumb-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    opacity: 0;
    transition:
      opacity 320ms ease-out,
      transform 600ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1));
  }
  .vc-thumb-img--loaded { opacity: 1; }

  .vc-thumb-placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #F4F4F5 0%, #E4E4E7 100%);
  }
  .vc-thumb-ph-box {
    width: 40px;
    height: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-left: 2px;
    background: var(--vx-ink, #0A0A0A);
    border: 1px solid #27272A;
    border-radius: 11px;
    color: #FFFFFF;
  }

  /* ── Pastilles ── */
  .vc-chips {
    position: absolute;
    top: 8px;
    left: 8px;
    display: flex;
    gap: 6px;
    z-index: 2;
  }
  .vc-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 24px;
    padding: 0 9px 0 8px;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: -0.005em;
    line-height: 1;
    white-space: nowrap;
  }
  .vc-chip--next {
    background: var(--vx-ink, #0A0A0A);
    color: #FFFFFF;
  }
  .vc-chip--seen {
    background: rgba(255, 255, 255, 0.94);
    color: var(--vx-green, #14472F);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }
  .vc-chip--type {
    background: rgba(255, 255, 255, 0.94);
    color: var(--vx-ink, #0A0A0A);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }
  .vc-chip--lock {
    position: absolute;
    left: 8px;
    bottom: 8px;
    z-index: 2;
    background: rgba(10, 10, 10, 0.82);
    color: #FFFFFF;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }

  .vc-duration {
    position: absolute;
    right: 8px;
    bottom: 8px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 7px;
    border-radius: 6px;
    background: rgba(10, 10, 10, 0.78);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: #FFFFFF;
    line-height: 1;
  }

  /* ── Lecture au survol ── */
  .vc-play {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 2;
    width: 44px;
    height: 44px;
    display: none;
    align-items: center;
    justify-content: center;
    padding-left: 2px;
    background: rgba(255, 255, 255, 0.95);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    border-radius: 12px;
    color: var(--vx-ink, #0A0A0A);
    box-shadow: 0 6px 20px rgba(10, 10, 10, 0.22);
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.88);
    transition:
      opacity 200ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1)),
      transform 260ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1));
    pointer-events: none;
  }
  @media (hover: hover) {
    .vc-play { display: flex; }
  }

  /* ── Body ── */
  .vc-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 12px 10px 10px;
  }
  .vc-main { min-width: 0; }

  .vc-title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.012em;
    color: var(--vx-ink, #0A0A0A);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-wrap: balance;
  }
  .vc-card--locked .vc-title { color: var(--vx-text-2, #52525B); }

  .vc-desc {
    margin: 4px 0 0;
    max-width: 62ch;
    font-size: 13.5px;
    font-weight: 400;
    line-height: 1.5;
    color: var(--vx-text-2, #52525B);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .vc-mark {
    margin: 0 -1px;
    padding: 0 1px;
    background: var(--vx-line, #E4E4E7);
    color: inherit;
    border-radius: 3px;
  }

  .vc-foot {
    margin-top: auto;
    padding-top: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .vc-expiry {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--vx-text-2, #52525B);
    line-height: 1.2;
  }
  .vc-expiry--urgent {
    padding: 5px 10px 5px 8px;
    background: var(--vx-ink, #0A0A0A);
    border-radius: 8px;
    color: #FFFFFF;
  }

  /* ── CTA (décoratif : le lien étiré porte le clic) ── */
  .vc-cta {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 14px;
    margin-left: auto;
    border: 1px solid transparent;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.005em;
    white-space: nowrap;
    transition:
      background 160ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1)),
      border-color 160ms,
      color 160ms;
  }
  .vc-cta--primary { background: var(--vx-ink, #0A0A0A); color: #FFFFFF; }
  .vc-cta--secondary {
    background: var(--vx-card, #FFFFFF);
    border-color: var(--vx-line, #E4E4E7);
    color: var(--vx-ink, #0A0A0A);
  }
  .vc-cta--ghost { padding: 0 6px; color: var(--vx-text-2, #52525B); }

  /* ── Responsive ── */
  @media (max-width: 640px) {
    .vc-card--row { flex-direction: column; }
    .vc-card--row .vc-thumb { flex: none; width: 100%; align-self: stretch; }
    .vc-card--row .vc-body { padding: 12px 10px 10px; }
    .vc-title { font-size: 14.5px; }
  }
  @media (min-width: 641px) {
    .vc-card--row .vc-body { padding: 14px 18px 10px 20px; }
    .vc-card--row .vc-title { font-size: 17px; letter-spacing: -0.016em; }
    .vc-card--row .vc-desc { margin-top: 6px; font-size: 14px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .vc-card,
    .vc-thumb-img,
    .vc-play,
    .vc-cta { transition: none; }
    .vc-card--interactive:hover .vc-thumb-img { transform: none; }
  }
`