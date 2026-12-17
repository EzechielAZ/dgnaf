import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../shared/lib/supabase';
import logoSrc from '../../../assets/logo.svg';

/* ───────────────────── Wording (un seul endroit) ───────────────────── */

const COPY = {
  daily: {
    group: 'Missions quotidiennes',
    period: 'À faire aujourd’hui',
    title: 'Regarder la Minute Afrignity',
    reward: '1 point par seconde',
  },
  weekly: {
    group: 'Mission hebdomadaire',
    period: 'À faire cette semaine',
    title: 'Regarder le Point de la semaine',
    reward: 'Active un multiplicateur ×2',
  },
  monthly: {
    group: 'Mission mensuelle',
    period: 'À faire ce mois-ci',
    title: 'Regarder le Point du mois',
    reward: 'Active un multiplicateur ×2',
  },
};

const INFO_TEXT = (
  <>
    <p>Chaque seconde de vidéo regardée rapporte 1 point.</p>
    <p>
      Le Point de la semaine et le Point du mois, regardés en entier, doublent tous les points
      gagnés pendant la période.
    </p>
    <p>
      La publicité qui suit la Minute Afrignity, vue en entier, multiplie par 10 les points de
      cette vidéo.
    </p>
  </>
);

/* ───────────────────────── Helpers ───────────────────────── */

const formatPoints = (n) =>
  Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');

const two = (n) => String(n).padStart(2, '0');

function formatUnlock(iso) {
  if (!iso) return 'bientôt';
  const d = new Date(iso);
  const hm = `${two(d.getHours())}h${two(d.getMinutes())}`;
  return d.toDateString() === new Date().toDateString()
    ? `à ${hm}`
    : `le ${two(d.getDate())}/${two(d.getMonth() + 1)} à ${hm}`;
}

function subtitleFor(kind, mission) {
  if (mission.state === 'locked') {
    return `Prochaine vidéo ${formatUnlock(mission.unlocks_at)}`;
  }
  if (mission.state === 'none') return 'Pas encore disponible';
  return COPY[kind].reward;
}

/* ───────────────────────── Icônes (SVG inline) ───────────────────────── */

const PlayIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const CalendarIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const CheckCircleIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="9 12 11.5 14.5 15.5 10" />
  </svg>
);

const InfoIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const BulbIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18h6" />
    <path d="M10 22h4" />
    <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
  </svg>
);

const CoinsIcon = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="9" cy="7" rx="6" ry="3" />
    <path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7" />
    <path d="M3 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4" />
    <path d="M15 10.5c2.7.3 6 1.4 6 3.5v4c0 1.7-2.7 3-6 3" />
  </svg>
);

const RefreshIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <polyline points="21 3 21 9 15 9" />
  </svg>
);

/* ───────────────────────── Sous-composants ───────────────────────── */

function MissionRow({ kind, mission, onPress }) {
  const done = mission.state === 'done';
  const clickable = mission.state === 'todo';
  const title = COPY[kind].title;
  const subtitle = subtitleFor(kind, mission);

  // Miniature réelle (fallback sur le placeholder si absente ou en erreur)
  const thumbUrl = mission.video?.thumbnail_url || null;
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);

  // Image déjà en cache : onLoad peut ne jamais se déclencher
  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) setImgLoaded(true);
  }, [thumbUrl]);

  // Réinitialise si l'URL change (changement de mission entre deux refresh)
  useEffect(() => {
    setImgError(false);
    setImgLoaded(false);
  }, [thumbUrl]);

  const showImage = !!thumbUrl && !imgError;

  return (
    <button
      type="button"
      onClick={clickable ? onPress : undefined}
      disabled={!clickable}
      aria-label={`${title}. ${done ? 'Terminée' : subtitle}`}
      className={`msn-row${!clickable && !done ? ' msn-row--muted' : ''}${done ? ' msn-row--done' : ''}`}
    >
      <span className="msn-thumb" aria-hidden="true">
        {showImage ? (
          <img
            ref={imgRef}
            src={thumbUrl}
            alt=""
            className={`msn-thumb-img${imgLoaded ? ' msn-thumb-img--loaded' : ''}`}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
          />
        ) : (
          <>
            <PlayIcon size={22} color="#FFFFFF" />
            <span className="msn-thumb-bar" />
          </>
        )}
      </span>

      <span className="msn-row-text">
        <span className="msn-row-title">{title}</span>
        <span className="msn-row-sub">{subtitle}</span>
      </span>

      {done ? (
        <span className="msn-status">
          <CheckCircleIcon size={26} color="var(--vx-ok)" />
          <span className="msn-status-label">Terminée</span>
        </span>
      ) : (
        <span className="msn-circle" aria-hidden="true" />
      )}
    </button>
  );
}

function MissionGroup({ kind, mission, onPress }) {
  const headId = `msn-group-${kind}`;
  return (
    <section className="msn-group" aria-labelledby={headId}>
      <header className="msn-group-head">
        <span className="msn-group-icon" aria-hidden="true">
          <CalendarIcon size={17} />
        </span>
        <div className="msn-group-text">
          <h2 id={headId} className="msn-group-title">{COPY[kind].group}</h2>
          <p className="msn-group-period">{COPY[kind].period}</p>
        </div>
      </header>
      <MissionRow kind={kind} mission={mission} onPress={onPress} />
    </section>
  );
}

function InfoModal({ onClose }) {
  const btnRef = useRef(null);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    btnRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="msn-modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="msn-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="msn-modal-title"
      >
        <span className="msn-modal-icon" aria-hidden="true">
          <InfoIcon size={22} />
        </span>
        <h2 id="msn-modal-title" className="msn-modal-title">Comment gagner des points</h2>
        <div className="msn-modal-body">{INFO_TEXT}</div>
        <button ref={btnRef} type="button" className="msn-btn msn-btn--primary" onClick={onClose}>
          Compris
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── Composant principal ───────────────────────── */

/**
 * Version web du composant Missions.
 *
 * @param {Object} props
 * @param {(video: object, kind: 'daily'|'weekly'|'monthly') => void} [props.onOpenVideo]
 * @param {React.ReactNode} [props.logo]
 */
export default function MissionsScreen({ onOpenVideo, logo }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [refreshing, setRefreshing] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const closeInfo = useCallback(() => setShowInfo(false), []);

  const load = useCallback(async () => {
    const { data: res, error } = await supabase.rpc('rpc_get_my_missions');
    if (error || !res || res.success === false) {
      setStatus((s) => (s === 'ready' ? s : 'error'));
      return;
    }
    setData(res);
    setStatus('ready');
  }, []);

  // Recharge au montage + à chaque retour d'onglet (équivalent web de useFocusEffect)
  useEffect(() => {
    load();
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const retry = useCallback(() => {
    setStatus('loading');
    load();
  }, [load]);

  const open = (kind) => {
    const video = data?.[kind]?.video;
    if (!video) return;
    if (onOpenVideo) {
      onOpenVideo(video, kind);
    } else {
      navigate(`/video-rewards/play/${video.id}`);
    }
  };

  return (
    <>
      <style>{CSS}</style>

      <div className="msn-root">
        {/* ══ EN-TÊTE DE MARQUE ══ */}
        <header className="msn-bar">
          <div className="msn-container msn-bar-inner">
            <div className="msn-brand">
              <span className="msn-logo" aria-hidden="true">
                {logo ?? <img src={logoSrc} alt="" className="msn-logo-img" />}
              </span>
              <span className="msn-brand-text">Afrignity</span>
            </div>

            <div
              className="msn-chip"
              role="status"
              aria-label={`Solde : ${formatPoints(data?.points ?? 0)} points`}
            >
              <span className="msn-chip-coin" aria-hidden="true">
                <CoinsIcon size={13} />
              </span>
              <span className="msn-chip-value">{formatPoints(data?.points ?? 0)} pts</span>
            </div>
          </div>
        </header>

        {/* ══ CONTENU ══ */}
        {status === 'loading' && (
          <div className="msn-center" role="status" aria-live="polite">
            <span className="msn-spinner" aria-hidden="true" />
            <span className="msn-sr">Chargement des missions…</span>
          </div>
        )}

        {status === 'error' && (
          <main className="msn-container msn-content">
            <div className="msn-state" role="alert">
              <span className="msn-state-icon" aria-hidden="true">
                <InfoIcon size={20} />
              </span>
              <h2 className="msn-state-title">Impossible de charger vos missions</h2>
              <p className="msn-state-text">Vérifiez votre connexion, puis réessayez.</p>
              <div className="msn-state-actions">
                <button type="button" className="msn-btn msn-btn--primary" onClick={retry}>
                  Réessayer
                </button>
              </div>
            </div>
          </main>
        )}

        {status === 'ready' && data && (
          <main className="msn-container msn-content">
            <div className="msn-title-row">
              <div className="msn-title-col">
                <h1 className="msn-title">Mes missions</h1>
                <p className="msn-subtitle">Faites ces actions pour gagner plus de points.</p>
              </div>
              <div className="msn-title-actions">
                <button
                  type="button"
                  className={`msn-iconbtn${refreshing ? ' msn-iconbtn--spin' : ''}`}
                  onClick={() => !refreshing && onRefresh()}
                  aria-label="Actualiser"
                  aria-busy={refreshing}
                  title="Actualiser"
                >
                  <RefreshIcon size={18} />
                </button>
                <button
                  type="button"
                  className="msn-iconbtn"
                  onClick={() => setShowInfo(true)}
                  aria-label="Comment gagner des points"
                  title="Comment gagner des points"
                >
                  <InfoIcon size={20} />
                </button>
              </div>
            </div>

            <div className="msn-groups">
              <MissionGroup kind="daily" mission={data.daily} onPress={() => open('daily')} />
              <MissionGroup kind="weekly" mission={data.weekly} onPress={() => open('weekly')} />
              <MissionGroup kind="monthly" mission={data.monthly} onPress={() => open('monthly')} />
            </div>

            {/* Astuce gagnante */}
            <aside className="msn-tip">
              <span className="msn-tip-icon" aria-hidden="true">
                <BulbIcon size={18} />
              </span>
              <div className="msn-tip-text-col">
                <h2 className="msn-tip-title">Astuce gagnante !</h2>
                <p className="msn-tip-body">
                  Regarder intégralement la publicité qui suit la Minute Afrignity vous permet de
                  multiplier <strong>par 10</strong> les points obtenus grâce à cette vidéo.
                </p>
              </div>
            </aside>
          </main>
        )}
      </div>

      {showInfo && <InfoModal onClose={closeInfo} />}
    </>
  );
}

/* ───────────────────────── CSS ───────────────────────── */

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap');

  .msn-root {
    --vx-ink: #140E2B;
    --vx-text-2: #52525B;
    --vx-text-3: #A1A1AA;
    --vx-line: #E4E4E7;
    --vx-line-2: #D4D4D8;
    --vx-fill: #F4F4F5;
    --vx-card: #FFFFFF;
    --vx-ok: #0F7A4D;

    --msn-pad: clamp(16px, 4vw, 40px);
    --msn-sticky-top: var(--app-sticky-top, 0px);
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: #F3F0FA;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    color: var(--vx-ink);
    -webkit-font-smoothing: antialiased;
  }

  .msn-container {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    padding-inline: var(--msn-pad);
    box-sizing: border-box;
  }
  .msn-sr {
    position: absolute;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  /* ── En-tête de marque ── */
  .msn-bar {
    position: sticky;
    top: var(--msn-sticky-top);
    z-index: 30;
    background: rgba(243, 240, 250, 0.86);
    border-bottom: 1px solid var(--vx-line);
    -webkit-backdrop-filter: blur(16px) saturate(1.6);
    backdrop-filter: blur(16px) saturate(1.6);
  }
  .msn-bar-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 64px;
  }
  .msn-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
  .msn-logo { display: inline-flex; align-items: center; flex-shrink: 0; }
  .msn-logo-img { height: 26px; width: auto; display: block; filter: brightness(0); }
  .msn-brand-text {
    font-size: 15.5px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.15;
    white-space: nowrap;
  }
  /* Pastille de points : or champagne, dégradé doux + relief */
  .msn-chip {
    position: relative;
    height: 32px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 11px 0 4px;
    background: linear-gradient(180deg, #FFF1BE 0%, #F7D468 52%, #E9B12C 100%);
    border: 1px solid #CF9A1C;
    border-radius: 10px;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.75),
      inset 0 -1px 0 rgba(140, 92, 0, 0.22),
      0 1px 2px rgba(120, 80, 0, 0.2),
      0 8px 14px -10px rgba(168, 112, 8, 0.55);
    font-size: 12.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: #3A2905;
    white-space: nowrap;
    overflow: hidden;
  }
  .msn-chip::before {
    content: '';
    position: absolute;
    inset: 0 0 50% 0;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0));
    pointer-events: none;
  }
  .msn-chip-coin {
    position: relative;
    width: 24px;
    height: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(180deg, #FFE8A0 0%, #E4A818 100%);
    border: 1px solid rgba(122, 82, 0, 0.35);
    border-radius: 999px;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 1px rgba(120, 80, 0, 0.2);
    color: #6B4700;
  }
  .msn-chip-value {
    position: relative;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.45);
  }

  /* ── Centre (chargement) ── */
  .msn-center {
    flex: 1;
    min-height: 340px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .msn-spinner {
    width: 24px;
    height: 24px;
    border: 1.5px solid var(--vx-line);
    border-top-color: var(--vx-ink);
    border-radius: 50%;
    animation: msn-spin 0.7s linear infinite;
  }
  @keyframes msn-spin { to { transform: rotate(360deg); } }

  /* ── Contenu ── */
  .msn-content {
    flex: 1;
    max-width: 760px;
    padding-top: 28px;
    padding-bottom: 96px;
    animation: msn-fade 200ms ease-out both;
  }
  @keyframes msn-fade { from { opacity: 0; } to { opacity: 1; } }

  .msn-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 24px;
  }
  .msn-title-col { flex: 1; min-width: 0; }
  .msn-title {
    margin: 0;
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    font-size: 24px;
    font-weight: 800;
    font-stretch: 85%;
    letter-spacing: -0.02em;
    line-height: 1.15;
    color: var(--vx-ink);
  }
  .msn-subtitle {
    margin: 6px 0 0;
    font-size: 14px;
    line-height: 1.5;
    color: var(--vx-text-2);
  }
  .msn-title-actions { display: flex; gap: 8px; flex-shrink: 0; }

  .msn-iconbtn {
    width: 40px;
    height: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
    color: var(--vx-text-2);
    cursor: pointer;
    transition: background 150ms, border-color 150ms, color 150ms, transform 120ms;
  }
  .msn-iconbtn:hover { background: var(--vx-fill); border-color: var(--vx-line-2); color: var(--vx-ink); }
  .msn-iconbtn:active { transform: scale(0.96); }
  .msn-iconbtn:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }
  .msn-iconbtn--spin svg { animation: msn-spin 0.9s linear infinite; }

  /* ── Groupes ── */
  .msn-groups { display: flex; flex-direction: column; gap: 14px; }
  .msn-group {
    padding: 14px;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 16px;
    box-shadow: 0 1px 2px rgba(15, 8, 38, 0.04);
  }
  .msn-group-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    padding: 0 2px;
  }
  .msn-group-icon {
    flex-shrink: 0;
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
  .msn-group-text { min-width: 0; }
  .msn-group-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.012em;
    line-height: 1.2;
  }
  .msn-group-period {
    margin: 2px 0 0;
    font-size: 12.5px;
    line-height: 1.3;
    color: var(--vx-text-2);
  }

  /* ── Ligne de mission ── */
  .msn-row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 14px 10px 10px;
    background: var(--vx-fill);
    border: 1px solid var(--vx-line);
    border-radius: 12px;
    font-family: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
    transition: background 150ms, border-color 150ms, transform 120ms;
  }
  .msn-row:hover:not(:disabled) { background: var(--vx-card); border-color: var(--vx-line-2); }
  .msn-row:active:not(:disabled) { transform: scale(0.99); }
  .msn-row:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }
  .msn-row:disabled { cursor: default; }
  .msn-row--muted { opacity: 0.6; }

  .msn-thumb {
    position: relative;
    flex: 0 0 auto;
    width: 64px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--vx-ink);
    border-radius: 9px;
    overflow: hidden;
  }
  /* Miniature réelle : remplit le cadre, fade-in au chargement */
  .msn-thumb-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    opacity: 0;
    transition: opacity 260ms ease-out;
  }
  .msn-thumb-img--loaded { opacity: 1; }

  /* Mission verrouillée / non dispo : on garde l'image mais désaturée */
  .msn-row--muted .msn-thumb-img { filter: grayscale(1); opacity: 0.85; }
  .msn-row--muted .msn-thumb-img--loaded { opacity: 0.85; }

  .msn-thumb-bar {
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 6px;
    height: 3px;
    background: #52525B;
    border-radius: 9999px;
  }
  .msn-row--done .msn-thumb-bar { background: var(--vx-ok); }

  .msn-row-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .msn-row-title {
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.3;
  }
  .msn-row-sub {
    margin-top: 3px;
    font-size: 12.5px;
    line-height: 1.35;
    color: var(--vx-text-2);
  }

  .msn-circle {
    flex: 0 0 auto;
    width: 26px;
    height: 26px;
    background: var(--vx-card);
    border: 1.5px solid var(--vx-line-2);
    border-radius: 50%;
    box-sizing: border-box;
  }
  .msn-status {
    flex: 0 0 auto;
    min-width: 60px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .msn-status-label {
    margin-top: 2px;
    font-size: 11px;
    font-weight: 600;
    color: var(--vx-ok);
  }

  /* ── Astuce ── */
  .msn-tip {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-top: 14px;
    padding: 14px;
    background: var(--vx-card);
    border: 1px solid var(--vx-line);
    border-radius: 16px;
    box-shadow: 0 1px 2px rgba(15, 8, 38, 0.04);
  }
  .msn-tip-icon {
    flex-shrink: 0;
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
  .msn-tip-text-col { flex: 1; min-width: 0; }
  .msn-tip-title {
    margin: 0 0 4px;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.012em;
    line-height: 1.3;
  }
  .msn-tip-body {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--vx-text-2);
  }
  .msn-tip-body strong { font-weight: 700; color: var(--vx-ink); }

  /* ── Boutons ── */
  .msn-btn {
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
  .msn-btn:active { transform: scale(0.97); }
  .msn-btn:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }
  .msn-btn--primary { background: var(--vx-ink); color: #FFFFFF; }
  .msn-btn--primary:hover { background: #2c2350; }

  /* ── État d'erreur ── */
  .msn-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 72px 24px;
    background: var(--vx-card);
    border: 1px dashed var(--vx-line-2);
    border-radius: 16px;
    text-align: center;
  }
  .msn-state-icon {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    background: var(--vx-ink);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    color: #FFFFFF;
  }
  .msn-state-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.014em;
  }
  .msn-state-text {
    margin: 6px 0 0;
    max-width: 44ch;
    font-size: 14px;
    line-height: 1.55;
    color: var(--vx-text-2);
  }
  .msn-state-actions { display: flex; justify-content: center; gap: 8px; margin-top: 22px; }

  /* ── Modal info ── */
  @keyframes msn-modal-in {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to   { opacity: 1; transform: none; }
  }
  .msn-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(15, 8, 38, 0.5);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    animation: msn-fade 160ms ease-out both;
  }
  .msn-modal {
    --vx-ink: #140E2B;
    --vx-text-2: #52525B;
    width: min(100%, 400px);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 30px 24px 20px;
    background: #FFFFFF;
    border-radius: 20px;
    box-shadow: 0 28px 70px -24px rgba(15, 8, 38, 0.5);
    text-align: center;
    color: var(--vx-ink);
    animation: msn-modal-in 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .msn-modal-icon {
    width: 48px;
    height: 48px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    background: var(--vx-ink);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 14px;
    color: #FFFFFF;
  }
  .msn-modal-title {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
    font-stretch: 85%;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  .msn-modal-body {
    margin: 10px 0 0;
    max-width: 36ch;
    font-size: 14px;
    line-height: 1.55;
    color: var(--vx-text-2);
  }
  .msn-modal-body p { margin: 0 0 10px; }
  .msn-modal-body p:last-child { margin-bottom: 0; }
  .msn-modal .msn-btn {
    width: 100%;
    height: 44px;
    margin-top: 20px;
  }
  .msn-modal .msn-btn--primary { background: var(--vx-ink); color: #FFFFFF; }
  .msn-modal .msn-btn--primary:hover { background: #2c2350; }
  .msn-modal .msn-btn:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }

  /* ── Responsive ── */
  @media (max-width: 560px) {
    .msn-content { padding-top: 20px; padding-bottom: 72px; }
    .msn-title { font-size: 21px; }
    .msn-thumb { width: 56px; height: 50px; }
    .msn-modal-backdrop { align-items: flex-end; padding: 0; }
    .msn-modal {
      width: 100%;
      padding-bottom: max(20px, env(safe-area-inset-bottom));
      border-radius: 20px 20px 0 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .msn-content,
    .msn-modal,
    .msn-modal-backdrop { animation: none; }
    .msn-row,
    .msn-iconbtn,
    .msn-btn,
    .msn-thumb-img { transition: none; }
    .msn-iconbtn--spin svg { animation-duration: 2.4s; }
    .msn-spinner { animation-duration: 1.6s; }
  }
`;