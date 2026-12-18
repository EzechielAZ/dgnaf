// ========== VIDEOS PAGE — Minutes Afrignity ==========
// Onglets « pills » individuelles (plus d'indicateur glissant, plus de container
// unique) — chaque pill a sa propre largeur, respirations, états hover/active
// indépendants. Passage en 3ᵉ onglet : Rendez-vous (hebdo + mensuelle).
import { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  FilmSlate,
  CalendarCheck,
  Infinity as InfinityIcon,
  ArrowClockwise,
  Flame,
  Coins,
  X,
  ArrowRight,
  ShieldWarning,
  CalendarStar,
  Lightbulb,
} from '@phosphor-icons/react'
import { useVideos } from '../hooks/useVideos'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import VideoList from '../components/VideoList'
import VideoSearchBar from '../components/VideoSearchBar'
import { tokenize, matchVideo } from '../utils/videoSearch'

// ── Filtres ──────────────────────────────────────────────────────────────────
const WEEKLY_TYPES = ['quotidienne', 'hebdomadaire']
const APPOINTMENT_TYPES = ['hebdomadaire', 'mensuelle']

const FILTERS = [
  { id: 'hebdomadaire', label: 'Cette semaine', types: WEEKLY_TYPES,      Icon: CalendarCheck },
  { id: 'rendezvous',   label: 'Rendez-vous',   types: APPOINTMENT_TYPES, Icon: CalendarStar },
  { id: 'permanente',   label: 'Permanentes',   types: ['permanente'],    Icon: InfinityIcon },
]

const SWITCH_DELAY = 650
const PERKS = { streakDays: 4, points: 120 }

const matchesFilter = (video, filter) =>
  !!video && Array.isArray(filter?.types) && filter.types.includes(video.type)

export default function VideosPage() {
  const { videos, loading, error, loadVideos, sequenceConfig } = useVideos()
  const { user, isAdult, isProfileComplete } = useAuthContext()
  const [params, setParams] = useSearchParams()

  const [query, setQuery] = useState(() => params.get('q') ?? '')
  const [activeFilter, setActiveFilter] = useState('hebdomadaire')
  const [switching, setSwitching] = useState(false)
  const userHasChosen = useRef(false)
  const switchTimer = useRef(null)

  const tokens = useMemo(() => tokenize(query), [query])
  const searching = tokens.length > 0

  const activeFilterDef = useMemo(
    () => FILTERS.find((f) => f.id === activeFilter) ?? FILTERS[0],
    [activeFilter],
  )

  // ── Recherche synchronisée dans l'URL (?q=)
  useEffect(() => {
    const id = setTimeout(() => {
      const current = params.get('q') ?? ''
      const next = query.trim()
      if (current === next) return
      const p = new URLSearchParams(params)
      if (next) p.set('q', next)
      else p.delete('q')
      setParams(p, { replace: true })
    }, 250)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  useEffect(() => () => clearTimeout(switchTimer.current), [])

  // ── Restriction d'âge
  const ageFilteredVideos = useMemo(() => {
    if (!videos) return videos
    if (!isAdult() || !isProfileComplete()) {
      return videos.filter((v) => !v.restricted)
    }
    return videos
  }, [videos, isAdult, isProfileComplete])

  const countsByFilter = useMemo(() => {
    const counts = {}
    FILTERS.forEach((f) => {
      counts[f.id] = ageFilteredVideos
        ? ageFilteredVideos.filter((v) => matchesFilter(v, f)).length
        : 0
    })
    return counts
  }, [ageFilteredVideos])

  useEffect(() => {
    if (!ageFilteredVideos || userHasChosen.current) return
    if (countsByFilter[activeFilter] === 0) {
      const fallback = FILTERS.find((f) => countsByFilter[f.id] > 0)
      if (fallback && fallback.id !== activeFilter) {
        setActiveFilter(fallback.id)
      }
    }
  }, [ageFilteredVideos, countsByFilter, activeFilter])

  const handleFilterClick = (id) => {
    userHasChosen.current = true
    if (id === activeFilter) return
    setActiveFilter(id)
    setSwitching(true)
    clearTimeout(switchTimer.current)
    switchTimer.current = setTimeout(() => setSwitching(false), SWITCH_DELAY)
  }

  const searchedVideos = useMemo(() => {
    if (!ageFilteredVideos || !searching) return ageFilteredVideos
    return ageFilteredVideos.filter((v) => matchVideo(v, tokens))
  }, [ageFilteredVideos, tokens, searching])

  const matchCounts = useMemo(() => {
    const counts = {}
    FILTERS.forEach((f) => {
      counts[f.id] = searchedVideos
        ? searchedVideos.filter((v) => matchesFilter(v, f)).length
        : 0
    })
    return counts
  }, [searchedVideos])

  const displayCounts = searching ? matchCounts : countsByFilter

  const filteredVideos = useMemo(() => {
    if (!searchedVideos) return searchedVideos
    return searchedVideos.filter((v) => matchesFilter(v, activeFilterDef))
  }, [searchedVideos, activeFilterDef])

  const hasRestrictedHidden = useMemo(() => {
    if (!videos || !user) return false
    const hasRestricted = videos.some((v) => v.restricted === true)
    return hasRestricted && (!isProfileComplete() || !isAdult())
  }, [videos, user, isProfileComplete, isAdult])

  const onTabKeyDown = (e, idx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    const next = FILTERS[(idx + dir + FILTERS.length) % FILTERS.length]
    handleFilterClick(next.id)
    document.getElementById(`vpg-tab-${next.id}`)?.focus()
  }

  const total = filteredVideos?.length ?? 0
  const trimmed = query.trim()
  const showMeta = searching && !switching && !loading && !error && total > 0

  let empty
  if (searching) {
    const other = FILTERS.find((f) => f.id !== activeFilter && matchCounts[f.id] > 0)
    const actions = []
    if (other) {
      const n = matchCounts[other.id]
      actions.push({
        label: `Voir ${n} résultat${n > 1 ? 's' : ''} dans ${other.label}`,
        onClick: () => handleFilterClick(other.id),
        variant: 'primary',
      })
    }
    actions.push({
      label: 'Effacer la recherche',
      onClick: () => setQuery(''),
      variant: other ? 'secondary' : 'primary',
    })
    empty = {
      icon: 'search',
      title: `Aucun résultat pour « ${trimmed} »`,
      text: 'Vérifiez l’orthographe ou essayez un autre mot-clé.',
      actions,
    }
  } else if (activeFilter === 'hebdomadaire') {
    empty = {
      icon: 'play',
      title: 'Aucune vidéo cette semaine',
      text: 'Les nouvelles vidéos apparaîtront ici dès leur publication.',
      actions: [{ label: 'Actualiser', onClick: loadVideos, variant: 'secondary' }],
    }
  } else if (activeFilter === 'rendezvous') {
    empty = {
      icon: 'play',
      title: 'Aucune vidéo de rendez-vous',
      text: 'Les Points de la semaine et du mois apparaîtront ici dès leur publication.',
      actions: [{ label: 'Actualiser', onClick: loadVideos, variant: 'secondary' }],
    }
  } else {
    empty = {
      icon: 'play',
      title: 'Aucune vidéo permanente',
      text: 'Les vidéos permanentes apparaîtront ici dès leur publication.',
      actions: [{ label: 'Actualiser', onClick: loadVideos, variant: 'secondary' }],
    }
  }

  return (
    <>
      <style>{CSS}</style>

      <div className="vpg-root">
        {/* ══ EN-TÊTE DE MARQUE ══ */}
        <header className="vpg-bar">
          <div className="vpg-container vpg-bar-inner">
            <div className="vpg-brand">
              <span className="vpg-mark" aria-hidden="true">
                <FilmSlate size={18} weight="fill" />
              </span>
              <div className="vpg-brand-text">
                <h1 className="vpg-title">Minutes</h1>
                <p className="vpg-tagline">Regardez, apprenez, gagnez des points</p>
              </div>
            </div>

            <div className="vpg-actions">
              <VideoSearchBar value={query} onChange={setQuery} videos={ageFilteredVideos} />

              <button type="button" className="vpg-chip" title={`Série de ${PERKS.streakDays} jours`} aria-label={`Série de ${PERKS.streakDays} jours`}>
                <Flame size={17} weight="fill" />
                <span>{PERKS.streakDays} j</span>
              </button>
              <button type="button" className="vpg-chip" title={`${PERKS.points} points`} aria-label={`${PERKS.points} points`}>
                <Coins size={17} weight="fill" />
                <span>{PERKS.points}</span>
              </button>
              <button
                type="button"
                className={`vpg-iconbtn${loading ? ' vpg-iconbtn--spin' : ''}`}
                onClick={() => !loading && loadVideos()}
                title="Actualiser"
                aria-label="Actualiser les vidéos"
                aria-busy={loading}
              >
                <ArrowClockwise size={18} weight="bold" />
              </button>
            </div>
          </div>

          {/* Onglets : pills individuelles, largeur au contenu */}
          <div className="vpg-container vpg-tabs-wrap">
            <div className="vpg-tabs" role="tablist" aria-label="Type de vidéos">
              {FILTERS.map((f, idx) => {
                const isActive = activeFilter === f.id
                const isEmptyTab = displayCounts[f.id] === 0
                return (
                  <button
                    key={f.id}
                    id={`vpg-tab-${f.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="vpg-panel"
                    tabIndex={isActive ? 0 : -1}
                    className={`vpg-tab${isActive ? ' vpg-tab--active' : ''}${isEmptyTab && !loading ? ' vpg-tab--empty' : ''}`}
                    onClick={() => handleFilterClick(f.id)}
                    onKeyDown={(e) => onTabKeyDown(e, idx)}
                  >
                    <span className="vpg-tab-icon" aria-hidden="true">
                      <f.Icon size={15} weight="bold" />
                    </span>
                    <span className="vpg-tab-label">{f.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </header>

        {/* ══ RESTRICTION D'ÂGE ══ */}
        {hasRestrictedHidden && (
          <div className="vpg-container vpg-notice-wrap">
            <div className="vpg-notice" role="note">
              <span className="vpg-notice-icon" aria-hidden="true">
                <ShieldWarning size={16} weight="bold" />
              </span>
              <p className="vpg-notice-text">
                Certaines vidéos sont réservées aux personnes majeures.
                {!isProfileComplete() && (
                  <Link to="/complete-profile" className="vpg-notice-link">
                    Compléter le profil
                    <ArrowRight size={13} weight="bold" />
                  </Link>
                )}
                {isProfileComplete() && !isAdult() && (
                  <span className="vpg-notice-note"> Vous n’avez pas l’âge requis.</span>
                )}
              </p>
            </div>
          </div>
        )}

        {/* ══ CONTENU ══ */}
        <main className="vpg-container vpg-content">
          {showMeta && (
            <p className="vpg-meta" aria-live="polite">
              <span>
                {total} résultat{total > 1 ? 's' : ''} pour <strong>« {trimmed} »</strong>
              </span>
              <button type="button" className="vpg-meta-clear" onClick={() => setQuery('')}>
                <X size={12} weight="bold" />
                Effacer
              </button>
            </p>
          )}

          <div
            key={activeFilter}
            id="vpg-panel"
            role="tabpanel"
            aria-labelledby={`vpg-tab-${activeFilter}`}
            aria-busy={loading || switching}
            className="vpg-panel"
          >
            {switching ? (
              <div className="vpg-loader" role="status" aria-live="polite">
                <span className="vpg-spinner" aria-hidden="true" />
                <span className="vpg-sr">Chargement des vidéos…</span>
              </div>
            ) : (
              <VideoList
                videos={filteredVideos}
                allVideos={ageFilteredVideos}
                loading={loading}
                error={error}
                sequenceConfig={sequenceConfig}
                view={activeFilter}
                tokens={tokens}
                empty={empty}
                onRetry={loadVideos}
              />
            )}
          </div>
        </main>

        {/* ══ ASTUCE — Comment gagner des points ══ */}
        <section className="vpg-tip" aria-labelledby="vpg-tip-title">
          <div className="vpg-container">
            <div className="vpg-tip-card">
              <header className="vpg-tip-head">
                <span className="vpg-tip-icon" aria-hidden="true">
                  <Lightbulb size={15} weight="fill" />
                </span>
                <h2 id="vpg-tip-title" className="vpg-tip-title">Comment vous gagnez des points</h2>
              </header>
              <ul className="vpg-tip-list">
                <li>
                  <span className="vpg-tip-n" aria-hidden="true">1</span>
                  <div>
                    <p className="vpg-tip-lead">Regardez vos vidéos</p>
                    <p className="vpg-tip-body">Chaque seconde de visionnage vous rapporte des points, selon la configuration en cours.</p>
                  </div>
                </li>
                <li>
                  <span className="vpg-tip-n" aria-hidden="true">2</span>
                  <div>
                    <p className="vpg-tip-lead">Boostez avec les publicités</p>
                    <p className="vpg-tip-body">Les publicités multiplient vos gains de base. Regardez-les pour gagner plus vite.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap');

  .vpg-root {
    --vx-ink: #140E2B;
    --vx-text-2: #52525B;
    --vx-text-3: #A1A1AA;
    --vx-line: #E4E4E7;
    --vx-line-2: #D4D4D8;
    --vx-fill: #F4F4F5;
    --vx-card: #FFFFFF;
    --vx-green: #14472F;

    /* Palette carte solde (Accueil) */
    --vx-night: #0F0826;
    --vx-night-2: #1d1140;
    --vx-night-3: #2A1A5E;

    --vpg-pad: clamp(16px, 4vw, 40px);
    --vpg-sticky-top: var(--app-sticky-top, 0px);
    min-height: 100%;
    background: #F3F0FA;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    color: var(--vx-ink);
    -webkit-font-smoothing: antialiased;
  }

  .vpg-container {
    max-width: 1280px;
    margin: 0 auto;
    padding-inline: var(--vpg-pad);
  }
  .vpg-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  /* ── En-tête de marque (2 rangées : actions, puis pills) ── */
  .vpg-bar {
    position: sticky;
    top: var(--vpg-sticky-top);
    z-index: 30;
    background: rgba(243, 240, 250, 0.86);
    border-bottom: 1px solid var(--vx-line);
    -webkit-backdrop-filter: blur(16px) saturate(1.6);
    backdrop-filter: blur(16px) saturate(1.6);
  }
  .vpg-bar-inner {
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 64px;
  }

  .vpg-brand { display: flex; align-items: center; gap: 11px; min-width: 0; flex-shrink: 0; }
  .vpg-mark {
    width: 34px;
    height: 34px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-ink);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    color: #FFFFFF;
  }
  .vpg-brand-text { min-width: 0; }

  /* Titre : Bricolage Grotesque explicite + stretch + underline bold */
  .vpg-title {
    margin: 0;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    font-size: 16px;
    font-weight: 800;
    font-stretch: 85%;
    letter-spacing: -0.02em;
    line-height: 1.15;
    white-space: nowrap;
    color: var(--vx-ink);
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 3px;
    text-decoration-color: var(--vx-ink);
  }
  .vpg-tagline {
    margin: 2px 0 0;
    font-size: 12px;
    line-height: 1.2;
    color: var(--vx-text-2);
    white-space: nowrap;
  }

  /* ── Actions à droite ── */
  .vpg-actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .vpg-chip,
  .vpg-iconbtn {
    position: relative;
    height: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
    font-family: inherit;
    color: var(--vx-ink);
    cursor: pointer;
    transition: background 150ms, border-color 150ms, transform 120ms;
  }
  .vpg-chip { padding: 0 12px 0 10px; font-size: 13.5px; font-weight: 650; font-variant-numeric: tabular-nums; }
  .vpg-iconbtn { width: 40px; color: var(--vx-text-2); }
  .vpg-chip:hover,
  .vpg-iconbtn:hover { background: var(--vx-fill); border-color: var(--vx-line-2); color: var(--vx-ink); }
  .vpg-chip:active,
  .vpg-iconbtn:active { transform: scale(0.96); }
  .vpg-chip:focus-visible,
  .vpg-iconbtn:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }

  .vpg-iconbtn--spin svg { animation: vpg-spin 0.9s linear infinite; }
  @keyframes vpg-spin { to { transform: rotate(360deg); } }

  /* ── Pills d'onglets ── */
  .vpg-tabs-wrap {
    border-top: 1px solid var(--vx-line);
    padding-block: 10px;
  }
  .vpg-tabs {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    scroll-snap-type: x proximity;
  }
  .vpg-tabs::-webkit-scrollbar { display: none; }

  .vpg-tab {
    flex: 0 0 auto;
    scroll-snap-align: start;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    height: 40px;
    padding: 0 14px 0 6px;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 999px;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.008em;
    color: var(--vx-text-2);
    white-space: nowrap;
    cursor: pointer;
    transition:
      background 160ms,
      border-color 160ms,
      color 160ms,
      transform 120ms,
      box-shadow 160ms;
  }
  .vpg-tab:hover {
    background: var(--vx-fill);
    border-color: var(--vx-line-2);
    color: var(--vx-ink);
  }
  .vpg-tab:active { transform: scale(0.97); }
  .vpg-tab:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }

  /* Actif : gradient radial de la carte solde (Accueil) */
  .vpg-tab--active {
    background: radial-gradient(120% 120% at 0% 0%, var(--vx-night-3) 0%, var(--vx-night-2) 40%, var(--vx-night) 100%);
    border-color: var(--vx-night);
    color: #FFFFFF;
    box-shadow: 0 1px 2px rgba(15, 8, 38, 0.18), 0 8px 20px -10px rgba(15, 8, 38, 0.35);
  }
  .vpg-tab--active:hover {
    background: radial-gradient(120% 120% at 0% 0%, var(--vx-night-3) 0%, var(--vx-night-2) 40%, var(--vx-night) 100%);
    border-color: var(--vx-night);
    color: #FFFFFF;
    box-shadow: 0 1px 2px rgba(15, 8, 38, 0.25), 0 12px 24px -10px rgba(15, 8, 38, 0.5);
  }

  .vpg-tab--empty:not(.vpg-tab--active) { opacity: 0.6; }
  .vpg-tab--empty:not(.vpg-tab--active):hover { opacity: 1; }

  .vpg-tab-icon {
    width: 26px;
    height: 26px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-fill);
    border: 1px solid var(--vx-line);
    border-radius: 999px;
    color: var(--vx-text-2);
    transition: background 160ms, border-color 160ms, color 160ms;
  }
  .vpg-tab:hover .vpg-tab-icon {
    background: var(--vx-card);
    border-color: var(--vx-line-2);
    color: var(--vx-ink);
  }
  .vpg-tab--active .vpg-tab-icon {
    background: rgba(255, 255, 255, 0.14);
    border-color: rgba(255, 255, 255, 0.18);
    color: #FFFFFF;
  }

  /* ── Avis restriction d'âge ── */
  .vpg-notice-wrap { padding-top: 16px; }
  .vpg-notice {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px 10px 10px;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
  }
  .vpg-notice-icon {
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-ink);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 8px;
    color: #FFFFFF;
  }
  .vpg-notice-text { margin: 0; flex: 1; font-size: 13.5px; line-height: 1.5; }
  .vpg-notice-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: 10px;
    font-weight: 600;
    color: var(--vx-ink);
    text-decoration: underline;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 3px;
  }
  .vpg-notice-note { color: var(--vx-text-2); }

  /* ── Contenu ── */
  .vpg-content { padding-top: 28px; padding-bottom: 24px; }

  .vpg-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 20px;
    font-size: 13.5px;
    line-height: 24px;
    font-variant-numeric: tabular-nums;
    color: var(--vx-text-2);
  }
  .vpg-meta strong { font-weight: 600; color: var(--vx-ink); }
  .vpg-meta-clear {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    padding: 0 10px 0 8px;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 8px;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--vx-ink);
    cursor: pointer;
    transition: background 140ms, border-color 140ms;
  }
  .vpg-meta-clear:hover { background: var(--vx-fill); border-color: var(--vx-line-2); }
  .vpg-meta-clear:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }

  @keyframes vpg-fade { from { opacity: 0; } to { opacity: 1; } }
  .vpg-panel { animation: vpg-fade 200ms ease-out both; }

  .vpg-loader {
    min-height: 340px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .vpg-spinner {
    width: 24px;
    height: 24px;
    border: 1.5px solid var(--vx-line);
    border-top-color: var(--vx-ink);
    border-radius: 50%;
    animation: vpg-spin 0.7s linear infinite;
  }

  /* ── Tip en bas ── */
  .vpg-tip {
    padding: 8px 0 calc(48px + env(safe-area-inset-bottom, 0px));
  }
  .vpg-tip-card {
    background: linear-gradient(145deg, #0F4D36 0%, #0A3B29 60%, #072B1E 100%);
    border: 1px solid rgba(255, 255, 255, 0.10);
    border-radius: 16px;
    padding: 18px 20px;
    box-shadow: 0 6px 18px rgba(7, 43, 30, 0.22);
  }
  .vpg-tip-head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  }
  .vpg-tip-icon {
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #FFFFFF;
    flex-shrink: 0;
  }
  .vpg-tip-title {
    margin: 0;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: -0.01em;
    line-height: 1.2;
    color: #FFFFFF;
  }
  .vpg-tip-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 14px;
  }
  .vpg-tip-list li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .vpg-tip-n {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.20);
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: #FFFFFF;
    margin-top: 1px;
  }
  .vpg-tip-lead {
    margin: 0;
    font-size: 13.5px;
    font-weight: 600;
    color: #FFFFFF;
    line-height: 1.3;
  }
  .vpg-tip-body {
    margin: 3px 0 0;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.78);
    line-height: 1.5;
  }

  /* ── Responsive ── */
  @media (min-width: 720px) {
    .vpg-tip-list { grid-template-columns: 1fr 1fr; gap: 24px; }
  }
  @media (max-width: 1180px) {
    .vpg-tagline { display: none; }
  }
  @media (max-width: 980px) {
    .vpg-bar-inner { flex-wrap: wrap; row-gap: 10px; padding-block: 12px; min-height: 0; }
    .vpg-actions { order: 2; }
  }
  @media (max-width: 560px) {
    .vpg-chip { display: none; }
    .vpg-content { padding-top: 20px; padding-bottom: 16px; }
    .vpg-tip { padding: 4px 0 calc(40px + env(safe-area-inset-bottom, 0px)); }
    .vpg-tab { height: 36px; font-size: 13px; padding: 0 12px 0 6px; }
    .vpg-tab-icon { width: 24px; height: 24px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .vpg-tab,
    .vpg-chip,
    .vpg-iconbtn { transition: none; }
    .vpg-panel { animation: none; }
    .vpg-iconbtn--spin svg { animation-duration: 2.4s; }
    .vpg-spinner { animation-duration: 1.6s; }
  }
`