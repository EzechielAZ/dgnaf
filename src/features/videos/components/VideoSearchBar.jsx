// ========== VIDEO SEARCH — Minutes Afrignity ==========
// Déclencheur compact (dans le header) + calque de recherche plein écran.
//   • « / » ou Ctrl/⌘ + K ouvrent le calque, Échap le ferme
//   • Résultats en direct, ↑ ↓ pour naviguer, Entrée pour ouvrir / valider
//   • Recherches récentes mémorisées sur l'appareil
// Entrée (sans sélection) applique la recherche à la page via onChange.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  MagnifyingGlass,
  X,
  ArrowLeft,
  ArrowUpLeft,
  ArrowRight,
  CaretRight,
  ClockCounterClockwise,
  Play,
  LockSimple,
  CalendarCheck,
  Infinity as InfinityIcon,
  Sparkle,
} from '@phosphor-icons/react'
import { tokenize, matchVideo, splitByMatches } from '../utils/videoSearch'

const RECENT_KEY = 'minutes-afrignity:recent-searches'
const MAX_RECENT = 6
const MAX_RESULTS = 8

const TYPE_META = {
  hebdomadaire: { label: 'Cette semaine', Icon: CalendarCheck },
  permanente: { label: 'Permanente', Icon: InfinityIcon },
}
const DEFAULT_META = { label: 'Vidéo', Icon: Play }

const isTypingTarget = (el) =>
  !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

const isLockedVideo = (v) => !!(v.sequence && !v.sequence.unlocked)

function loadRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
    return Array.isArray(raw) ? raw.filter((s) => typeof s === 'string').slice(0, MAX_RECENT) : []
  } catch {
    return []
  }
}
function storeRecent(list) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list))
  } catch {
    /* stockage indisponible : on ignore */
  }
}

function Highlight({ text, tokens }) {
  if (!tokens?.length) return text
  return (
    <>
      {splitByMatches(text, tokens).map((seg, i) =>
        seg.hit ? <mark key={i} className="vsl-mark">{seg.text}</mark> : seg.text
      )}
    </>
  )
}

// ─── Ligne de résultat ────────────────────────────────────────────────────────
function ResultRow({ video, tokens, active, id, onPick, onHover }) {
  const locked = isLockedVideo(video)
  const { label, Icon } = TYPE_META[video.type] || DEFAULT_META
  return (
    <li role="option" id={id} aria-selected={active} aria-disabled={locked || undefined}>
      <button
        type="button"
        tabIndex={-1}
        className={`vsl-row${active ? ' vsl-row--active' : ''}${locked ? ' vsl-row--locked' : ''}`}
        onClick={() => onPick(video)}
        onMouseMove={onHover}
      >
        <span className="vsl-thumb">
          {video.thumbnail_url ? (
            <img src={video.thumbnail_url} alt="" loading="lazy" decoding="async" />
          ) : (
            <span className="vsl-thumb-ph" aria-hidden="true">
              <Play size={14} weight="fill" />
            </span>
          )}
          {video.duree && <span className="vsl-dur">{video.duree}</span>}
        </span>

        <span className="vsl-info">
          <span className="vsl-title">
            <Highlight text={video.titre} tokens={tokens} />
          </span>
          {video.description && (
            <span className="vsl-desc">
              <Highlight text={video.description} tokens={tokens} />
            </span>
          )}
          <span className="vsl-meta">
            <Icon size={13} weight="bold" aria-hidden="true" />
            {label}
            {locked && (
              <>
                <LockSimple size={12} weight="bold" aria-hidden="true" />
                Verrouillée
              </>
            )}
          </span>
        </span>

        {!locked && <CaretRight className="vsl-chevron" size={16} weight="bold" aria-hidden="true" />}
      </button>
    </li>
  )
}

// ─── Calque plein écran ───────────────────────────────────────────────────────
function SearchLayer({ initial, videos, onCommit, onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [draft, setDraft] = useState(initial)
  const [active, setActive] = useState(-1)
  const [recent, setRecent] = useState(loadRecent)

  const tokens = useMemo(() => tokenize(draft), [draft])
  const searching = tokens.length > 0

  const matches = useMemo(
    () => (searching && videos ? videos.filter((v) => matchVideo(v, tokens)) : []),
    [videos, tokens, searching]
  )
  const discover = useMemo(
    () =>
      videos
        ? videos
            .filter((v) => !isLockedVideo(v))
            .sort((a, b) => new Date(b.date_publication || 0) - new Date(a.date_publication || 0))
            .slice(0, 5)
        : [],
    [videos]
  )
  const rows = searching ? matches.slice(0, MAX_RESULTS) : discover

  // Focus, blocage du défilement de la page, Échap
  useEffect(() => {
    const input = inputRef.current
    input?.focus()
    input?.select()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  useEffect(() => {
    if (active < 0) return
    document.getElementById(`vsl-opt-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const remember = (q) => {
    const t = q.trim()
    if (!t) return
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, MAX_RECENT)
    setRecent(next)
    storeRecent(next)
  }

  const commit = (q) => {
    const t = q.trim()
    remember(t)
    onCommit(t)
  }

  const pick = (video) => {
    if (isLockedVideo(video)) return
    if (searching) remember(draft)
    onClose()
    navigate(`/video-rewards/play/${video.id}`)
  }

  const onInputKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!rows.length) return
      e.preventDefault()
      const dir = e.key === 'ArrowDown' ? 1 : -1
      // Cycle : -1 (champ seul) → 0 … n-1 → -1
      setActive((i) => {
        const next = i + dir
        if (next < -1) return rows.length - 1
        if (next >= rows.length) return -1
        return next
      })
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (active >= 0 && rows[active]) pick(rows[active])
      else if (draft.trim()) commit(draft)
    }
  }

  const removeRecent = (r) => {
    const next = recent.filter((x) => x !== r)
    setRecent(next)
    storeRecent(next)
  }

  const showRecent = !searching && recent.length > 0

  return createPortal(
    <div className="vsl" role="dialog" aria-modal="true" aria-label="Recherche de vidéos">
      <div className="vsl-top">
        <div className="vsl-top-inner">
          <button type="button" className="vsl-iconbtn" onClick={onClose} aria-label="Fermer la recherche">
            <ArrowLeft size={18} weight="bold" />
          </button>

          <div className="vsl-field">
            <MagnifyingGlass className="vsl-field-icon" size={18} weight="bold" aria-hidden="true" />
            <input
              ref={inputRef}
              className="vsl-input"
              type="text"
              role="combobox"
              aria-expanded={rows.length > 0}
              aria-controls="vsl-list"
              aria-activedescendant={active >= 0 ? `vsl-opt-${active}` : undefined}
              aria-label="Rechercher une vidéo"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Rechercher une vidéo"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                setActive(-1)
              }}
              onKeyDown={onInputKeyDown}
            />
            {draft && (
              <button
                type="button"
                className="vsl-clear"
                aria-label="Effacer"
                onClick={() => {
                  setDraft('')
                  setActive(-1)
                  inputRef.current?.focus()
                }}
              >
                <X size={12} weight="bold" />
              </button>
            )}
          </div>

          <button
            type="button"
            className="vsl-go"
            onClick={() => draft.trim() && commit(draft)}
            disabled={!draft.trim()}
          >
            Rechercher
          </button>
        </div>
      </div>

      <div className="vsl-body">
        <div className="vsl-body-inner">
          {showRecent && (
            <section className="vsl-group" aria-label="Recherches récentes">
              <div className="vsl-group-head">
                <h2>Récentes</h2>
                <button
                  type="button"
                  className="vsl-link"
                  onClick={() => {
                    setRecent([])
                    storeRecent([])
                  }}
                >
                  Tout effacer
                </button>
              </div>
              <ul className="vsl-recents">
                {recent.map((r) => (
                  <li key={r} className="vsl-recent">
                    <button type="button" className="vsl-recent-main" onClick={() => commit(r)}>
                      <ClockCounterClockwise size={16} weight="bold" aria-hidden="true" />
                      <span>{r}</span>
                    </button>
                    <button
                      type="button"
                      className="vsl-mini"
                      aria-label={`Reprendre « ${r} » dans le champ`}
                      onClick={() => {
                        setDraft(r)
                        inputRef.current?.focus()
                      }}
                    >
                      <ArrowUpLeft size={14} weight="bold" />
                    </button>
                    <button
                      type="button"
                      className="vsl-mini"
                      aria-label={`Supprimer « ${r} »`}
                      onClick={() => removeRecent(r)}
                    >
                      <X size={13} weight="bold" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {rows.length > 0 && (
            <section className="vsl-group" aria-label={searching ? 'Résultats' : 'À découvrir'}>
              <div className="vsl-group-head">
                <h2>
                  {searching ? (
                    `${matches.length} résultat${matches.length > 1 ? 's' : ''}`
                  ) : (
                    <>
                      <Sparkle size={14} weight="fill" aria-hidden="true" /> À découvrir
                    </>
                  )}
                </h2>
              </div>
              <ul id="vsl-list" role="listbox" className="vsl-rows">
                {rows.map((v, i) => (
                  <ResultRow
                    key={v.id}
                    id={`vsl-opt-${i}`}
                    video={v}
                    tokens={tokens}
                    active={i === active}
                    onPick={pick}
                    onHover={() => active !== i && setActive(i)}
                  />
                ))}
              </ul>

              {searching && (
                <button type="button" className="vsl-all" onClick={() => commit(draft)}>
                  Voir tous les résultats pour « {draft.trim()} »
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </button>
              )}
            </section>
          )}

          {searching && matches.length === 0 && (
            <div className="vsl-empty">
              <span className="vsl-empty-icon">
                <MagnifyingGlass size={20} weight="bold" />
              </span>
              <h2>Aucun résultat pour « {draft.trim()} »</h2>
              <p>Vérifiez l’orthographe ou essayez un autre mot-clé.</p>
            </div>
          )}

          {!searching && !showRecent && rows.length === 0 && (
            <div className="vsl-empty">
              <span className="vsl-empty-icon">
                <MagnifyingGlass size={20} weight="bold" />
              </span>
              <h2>Que souhaitez-vous regarder ?</h2>
              <p>Tapez un titre ou un mot-clé. Les accents n’ont pas d’importance.</p>
            </div>
          )}
        </div>
      </div>

      <div className="vsl-foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> naviguer</span>
        <span><kbd>↵</kbd> ouvrir</span>
        <span><kbd>Échap</kbd> fermer</span>
      </div>
    </div>,
    document.body
  )
}

// ─── Déclencheur (dans le header) ─────────────────────────────────────────────
export default function VideoSearchBar({ value, onChange, videos, placeholder = 'Rechercher' }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)

  const close = useCallback(() => {
    setOpen(false)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  useEffect(() => {
    if (open) return
    const onKey = (e) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'
      const isSlash =
        e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)
      if (!isCmdK && !isSlash) return
      e.preventDefault()
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <style>{CSS}</style>

      <div className={`vsb${value ? ' vsb--has-value' : ''}`}>
        <button
          ref={triggerRef}
          type="button"
          className="vsb-open"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={value ? `Recherche : ${value}. Modifier` : 'Rechercher une vidéo'}
        >
          <MagnifyingGlass className="vsb-icon" size={17} weight="bold" aria-hidden="true" />
          <span className={`vsb-text${value ? ' vsb-text--value' : ''}`}>{value || placeholder}</span>
          {!value && <kbd className="vsb-kbd" aria-hidden="true">/</kbd>}
        </button>
        {value && (
          <button
            type="button"
            className="vsb-clear"
            aria-label="Effacer la recherche"
            onClick={() => onChange('')}
          >
            <X size={12} weight="bold" />
          </button>
        )}
      </div>

      {open && (
        <SearchLayer
          initial={value}
          videos={videos}
          onClose={close}
          onCommit={(q) => {
            onChange(q)
            close()
          }}
        />
      )}
    </>
  )
}

const CSS = `
  /* ── Déclencheur ── */
  .vsb {
    position: relative;
    display: flex;
    align-items: center;
    width: clamp(220px, 24vw, 320px);
    height: 40px;
    background: var(--vx-card, #FFFFFF);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 12px;
    transition: border-color 150ms, background 150ms;
  }
  .vsb:hover { border-color: var(--vx-line-2, #D4D4D8); }
  .vsb:focus-within { border-color: var(--vx-ink, #0A0A0A); }

  .vsb-open {
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 10px 0 12px;
    background: transparent;
    border: 0;
    border-radius: inherit;
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    font-size: 14px;
    color: var(--vx-text-3, #A1A1AA);
    text-align: left;
    cursor: text;
    outline: none;
  }
  .vsb-icon { flex-shrink: 0; color: var(--vx-text-2, #52525B); }
  .vsb-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 450;
  }
  .vsb-text--value { color: var(--vx-ink, #0A0A0A); font-weight: 550; }

  .vsb-kbd {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    background: var(--vx-fill, #F4F4F5);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 6px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    color: var(--vx-text-2, #52525B);
    line-height: 1;
  }
  .vsb-clear {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    margin-right: 8px;
    padding: 0;
    background: var(--vx-fill, #F4F4F5);
    border: 0;
    border-radius: 7px;
    color: var(--vx-text-2, #52525B);
    cursor: pointer;
    transition: background 140ms, color 140ms;
  }
  .vsb-clear:hover { background: var(--vx-line, #E4E4E7); color: var(--vx-ink, #0A0A0A); }
  .vsb-open:focus-visible,
  .vsb-clear:focus-visible { outline: 2px solid var(--vx-ink, #0A0A0A); outline-offset: 2px; }

  @media (hover: none) { .vsb-kbd { display: none; } }

  /* Mobile : simple bouton-icône */
  @media (max-width: 720px) {
    .vsb { width: 40px; }
    .vsb-open { justify-content: center; padding: 0; }
    .vsb-text, .vsb-kbd, .vsb-clear { display: none; }
    .vsb--has-value { background: var(--vx-ink, #0A0A0A); border-color: var(--vx-ink, #0A0A0A); }
    .vsb--has-value .vsb-icon { color: #FFFFFF; }
  }

  /* ── Calque plein écran ── */
  @keyframes vsl-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
  .vsl {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    background: rgba(255, 255, 255, 0.97);
    -webkit-backdrop-filter: blur(20px) saturate(1.4);
    backdrop-filter: blur(20px) saturate(1.4);
    font-family: var(--font-sans, 'Bricolage Grotesque'), sans-serif;
    color: var(--vx-ink, #0A0A0A);
    animation: vsl-in 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  .vsl-top { flex-shrink: 0; border-bottom: 1px solid var(--vx-line, #E4E4E7); }
  .vsl-top-inner {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px clamp(14px, 4vw, 24px);
  }

  .vsl-iconbtn {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 12px;
    color: var(--vx-ink, #0A0A0A);
    cursor: pointer;
    transition: background 140ms;
  }
  .vsl-iconbtn:hover { background: var(--vx-fill, #F4F4F5); }

  .vsl-field {
    position: relative;
    flex: 1;
    min-width: 0;
    height: 44px;
    display: flex;
    align-items: center;
    background: var(--vx-fill, #F4F4F5);
    border: 1px solid transparent;
    border-radius: 12px;
    transition: background 150ms, border-color 150ms, box-shadow 150ms;
  }
  .vsl-field:focus-within {
    background: #FFFFFF;
    border-color: var(--vx-ink, #0A0A0A);
    box-shadow: 0 0 0 4px rgba(10, 10, 10, 0.06);
  }
  .vsl-field-icon { position: absolute; left: 14px; color: var(--vx-text-2, #52525B); pointer-events: none; }
  .vsl-input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 8px 0 44px;
    background: transparent;
    border: 0;
    outline: none;
    font-family: inherit;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: -0.005em;
    color: var(--vx-ink, #0A0A0A);
  }
  .vsl-input::placeholder { color: var(--vx-text-3, #A1A1AA); font-weight: 400; }
  .vsl-clear {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    margin-right: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-line, #E4E4E7);
    border: 0;
    border-radius: 7px;
    color: var(--vx-ink, #0A0A0A);
    cursor: pointer;
  }
  .vsl-clear:hover { background: var(--vx-line-2, #D4D4D8); }

  .vsl-go {
    flex-shrink: 0;
    height: 44px;
    padding: 0 18px;
    background: var(--vx-ink, #0A0A0A);
    border: 0;
    border-radius: 12px;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    color: #FFFFFF;
    cursor: pointer;
    transition: opacity 140ms, transform 120ms;
  }
  .vsl-go:disabled { opacity: 0.28; cursor: default; }
  .vsl-go:not(:disabled):active { transform: scale(0.97); }

  .vsl-iconbtn:focus-visible,
  .vsl-go:focus-visible,
  .vsl-clear:focus-visible,
  .vsl-mini:focus-visible,
  .vsl-link:focus-visible,
  .vsl-all:focus-visible,
  .vsl-recent-main:focus-visible { outline: 2px solid var(--vx-ink, #0A0A0A); outline-offset: 2px; }

  .vsl-body { flex: 1; overflow-y: auto; overscroll-behavior: contain; }
  .vsl-body-inner {
    max-width: 780px;
    margin: 0 auto;
    padding: 20px clamp(14px, 4vw, 24px) 48px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .vsl-group-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    padding-inline: 4px;
  }
  .vsl-group-head h2 {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.005em;
    color: var(--vx-text-2, #52525B);
  }
  .vsl-link {
    padding: 4px 6px;
    background: transparent;
    border: 0;
    border-radius: 6px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--vx-ink, #0A0A0A);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  /* Récentes */
  .vsl-recents { list-style: none; margin: 0; padding: 0; }
  .vsl-recent { display: flex; align-items: center; gap: 2px; border-radius: 10px; }
  .vsl-recent:hover { background: var(--vx-fill, #F4F4F5); }
  .vsl-recent-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    height: 44px;
    padding: 0 8px 0 10px;
    background: transparent;
    border: 0;
    border-radius: 10px;
    font-family: inherit;
    font-size: 15px;
    font-weight: 500;
    color: var(--vx-ink, #0A0A0A);
    text-align: left;
    cursor: pointer;
  }
  .vsl-recent-main svg { flex-shrink: 0; color: var(--vx-text-3, #A1A1AA); }
  .vsl-recent-main span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vsl-mini {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 0;
    border-radius: 8px;
    color: var(--vx-text-3, #A1A1AA);
    cursor: pointer;
  }
  .vsl-mini:hover { background: var(--vx-line, #E4E4E7); color: var(--vx-ink, #0A0A0A); }

  /* Résultats */
  .vsl-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
  .vsl-row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 8px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 14px;
    font-family: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
    transition: background 120ms, border-color 120ms;
  }
  .vsl-row--active { background: var(--vx-fill, #F4F4F5); border-color: var(--vx-line, #E4E4E7); }
  .vsl-row--locked { cursor: not-allowed; opacity: 0.6; }

  .vsl-thumb {
    position: relative;
    flex: 0 0 132px;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: 9px;
    background: var(--vx-line, #E4E4E7);
  }
  .vsl-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .vsl-thumb-ph {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--vx-text-2, #52525B);
  }
  .vsl-dur {
    position: absolute;
    right: 5px;
    bottom: 5px;
    padding: 2px 5px;
    background: rgba(10, 10, 10, 0.78);
    border-radius: 5px;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.2;
    color: #FFFFFF;
  }

  .vsl-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .vsl-title {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.012em;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .vsl-desc {
    font-size: 13px;
    line-height: 1.4;
    color: var(--vx-text-2, #52525B);
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .vsl-meta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 2px;
    font-size: 12px;
    font-weight: 500;
    color: var(--vx-text-3, #A1A1AA);
  }
  .vsl-meta svg { flex-shrink: 0; }
  .vsl-chevron { flex-shrink: 0; margin-right: 4px; color: var(--vx-text-3, #A1A1AA); opacity: 0; transition: opacity 120ms; }
  .vsl-row--active .vsl-chevron { opacity: 1; }

  .vsl-mark {
    padding: 0 1px;
    margin: 0 -1px;
    background: var(--vx-line, #E4E4E7);
    color: inherit;
    border-radius: 3px;
  }

  .vsl-all {
    width: 100%;
    margin-top: 10px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: var(--vx-card, #FFFFFF);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 12px;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    color: var(--vx-ink, #0A0A0A);
    cursor: pointer;
    transition: background 140ms, border-color 140ms;
  }
  .vsl-all:hover { background: var(--vx-fill, #F4F4F5); border-color: var(--vx-line-2, #D4D4D8); }

  .vsl-empty { display: flex; flex-direction: column; align-items: center; padding: 56px 16px; text-align: center; }
  .vsl-empty-icon {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    background: var(--vx-ink, #0A0A0A);
    border: 1px solid #27272A;
    border-radius: 12px;
    color: #FFFFFF;
  }
  .vsl-empty h2 { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: -0.014em; }
  .vsl-empty p { margin: 6px 0 0; max-width: 40ch; font-size: 14px; line-height: 1.5; color: var(--vx-text-2, #52525B); }

  /* Aide clavier (souris uniquement) */
  .vsl-foot {
    flex-shrink: 0;
    display: none;
    justify-content: center;
    gap: 22px;
    padding: 10px 16px;
    border-top: 1px solid var(--vx-line, #E4E4E7);
    font-size: 12px;
    color: var(--vx-text-2, #52525B);
  }
  .vsl-foot span { display: inline-flex; align-items: center; gap: 6px; }
  .vsl-foot kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    background: var(--vx-fill, #F4F4F5);
    border: 1px solid var(--vx-line, #E4E4E7);
    border-radius: 5px;
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    color: var(--vx-ink, #0A0A0A);
  }
  @media (hover: hover) { .vsl-foot { display: flex; } }

  @media (max-width: 560px) {
    .vsl-go { display: none; }
    .vsl-thumb { flex-basis: 108px; }
    .vsl-chevron { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .vsl { animation: none; }
  }
`