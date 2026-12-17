// ========== ACCUEIL MEMBRE — Mon espace Afrignity ==========
// Header et barre de navigation basse : composants externes.
import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { useDashboard } from '../hooks/useDashboard'
import { dashboardService } from '../services/dashboardService'
import Ambassadeur from './Ambassadeur'

/* ── Boutique vendeur : désormais externalisée ── */
const STORE_URL = 'https://store.afrignity.online'
const isExternalUrl = (url) => /^https?:\/\//i.test(url ?? '')

/* Lien intelligent : <a target="_blank"> pour l'externe, <Link> pour l'interne */
const SmartLink = ({ to, children, ...props }) => {
  if (isExternalUrl(to)) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    )
  }
  return <Link to={to} {...props}>{children}</Link>
}

/* Routes réelles (alignées sur App.jsx) */
const R = {
  videos: '/videos',
  missions: '/missions',
  shop: '/boutique',          // la boutique (où on achète)
  vendeur: STORE_URL,         // espace vendeur → externalisé (store.afrignity.online)
  network: '/parrainage',
  wallet: '/gains',
  withdraw: '/gains',
  visuals: '/marketing',
  ecommerce: '/boutique',     // service « E-commerce » (achat)
  elearning: '/videos',       // service « E-learning »
  finance: '/gains',          // service « Gestion financière »
  business: STORE_URL,        // service « Entrepreneuriat » → même store
}
const PLAY = (id) => `/video-rewards/play/${id}`

const SHORTCUTS = [['videos', 'Vidéos', 'videos'], ['missions', 'Missions', 'missions'], ['shop', 'Boutique', 'shop'], ['network', 'Réseau', 'network'], ['wallet', 'Gains', 'wallet'], ['visuals', 'Visuels', 'visuals']]

/* [titre, description, route, fond bas, accent] */
const SERVICES = [
  ['E-commerce', 'Vendez des produits sélectionnés, partagez votre boutique en un lien et suivez chaque commande et commission en temps réel.', 'ecommerce', '#FFD7B0', '#E07B20'],
  ['E-learning', 'Formez-vous à un métier du numérique avec des parcours guidés, des vidéos à la demande et un suivi clair de votre progression.', 'elearning', '#DCC8FA', '#6C3FC8'],
  ['Gestion financière', 'Pilotez votre budget, fixez vos objectifs d’épargne et visualisez ce qui entre, sort et se construit, mois après mois.', 'finance', '#B8EBD5', '#0F7A4D'],
  ['Entrepreneuriat', 'Passez de l’idée au premier client avec une méthode éprouvée, des pairs qui avancent et un réseau de compétences à portée.', 'business', '#FFE08F', '#B88A00'],
]

/* Motifs SVG décoratifs (haut de carte service) */
const SVC_PATTERNS = {
  ecommerce: (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="40" cy="30" r="16" />
        <circle cx="100" cy="70" r="12" />
        <circle cx="155" cy="30" r="20" />
        <circle cx="175" cy="90" r="8" />
        <circle cx="30" cy="95" r="10" />
      </g>
    </svg>
  ),
  elearning: (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M15 105 Q 55 50 100 105" />
        <path d="M100 105 Q 145 50 185 105" />
        <circle cx="100" cy="30" r="14" />
        <circle cx="160" cy="60" r="7" />
        <circle cx="40" cy="60" r="5" />
      </g>
    </svg>
  ),
  finance: (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M10 100 L 45 70 L 80 85 L 115 45 L 150 60 L 190 20" />
        <path d="M10 112 L 190 112" strokeDasharray="2 5" />
        <circle cx="150" cy="60" r="4" fill="currentColor" />
        <circle cx="115" cy="45" r="3" fill="currentColor" />
      </g>
    </svg>
  ),
  business: (
    <svg viewBox="0 0 200 120" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="100" cy="60" r="22" />
        <path d="M100 38 V 22 M 100 98 V 82 M 78 60 H 62 M 122 60 H 138" />
        <path d="M40 30 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 z" />
        <path d="M165 80 l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3 z" />
      </g>
    </svg>
  ),
}

const fmt = (n) => n.toLocaleString('fr-FR')
const SK_BARS = [45, 70, 55, 85, 60, 92, 75]
const GHOST_BARS = [28, 44, 34, 56, 40, 62, 50]

/* ── Cache mémoire : survit au démontage de la page (changement d'onglet de l'app) ── */
const STALE_MS = 60_000
const cache = { uid: null, history: null, permanent: null, snap: null, at: 0 }
const bucket = (uid) => {
  if (cache.uid !== uid) Object.assign(cache, { uid, history: null, permanent: null, snap: null, at: 0 })
  return cache
}

/* Icônes SVG (grille 24×24, trait uniforme) */
const PATHS = {
  videos: <><circle cx="12" cy="12" r="10" /><path d="M10 8.5l5.5 3.5-5.5 3.5z" /></>,
  missions: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M8 12.5l3 3 5.5-6.5" /></>,
  shop: <><path d="M5 9h14l-1 11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" /><path d="M9 9V7a3 3 0 0 1 6 0v2" /></>,
  network: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20v-1a5.5 5.5 0 0 1 5.5-5.5h2A5.5 5.5 0 0 1 15.5 19v1" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M18.5 14a5 5 0 0 1 3 4.6V20" /></>,
  wallet: <><path d="M19 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6" /><circle cx="16.5" cy="14" r="1.2" /></>,
  withdraw: <><circle cx="12" cy="12" r="10" /><path d="M8.5 15.5l7-7" /><path d="M9.5 8.5h6v6" /></>,
  visuals: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="8.5" cy="8.5" r="1.6" /><path d="M21 15l-5-5L5 21" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  spark: <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" /></>,
  arrow: <><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></>,
  arrowUpRight: <><path d="M7 7h10v10" /><path d="M7 17L17 7" /></>,
}

const Icon = ({ name, size = 28, stroke = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{PATHS[name]}</svg>
)

function useCount(target, animate = true) {
  const [n, setN] = useState(animate ? 0 : target)
  useEffect(() => {
    if (!animate) { setN(target); return }
    let frame, start
    const tick = (t) => {
      start ??= t
      const p = Math.min(1, (t - start) / 900)
      setN(Math.round(target * (1 - (1 - p) ** 3)))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, animate])
  return n
}

/* Vignette réelle (thumbnail_url) avec repli dégradé + play si absente ou en erreur */
function VideoThumb({ src, duree }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  return (
    <div className="me-thumb">
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" decoding="async"
          className={loaded ? 'on' : ''} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
      ) : (
        <Icon name="videos" size={56} stroke={1.4} />
      )}
      {duree && <b className="me-dur">{duree}</b>}
    </div>
  )
}

const Head = ({ title, to, more }) => (
  <div className="me-head"><h2>{title}</h2><Link to={to}>{more}</Link></div>
)

export default function Accueil() {
  const { user, profile } = useAuthContext()
  const uid = user?.id
  const live = useDashboard()
  const { loading, error } = live
  const c = uid ? bucket(uid) : null

  /* Dernier état connu du hook : affiché tout de suite au retour sur la page */
  useEffect(() => {
    if (c && !loading) c.snap = { totals: live.points, referralStats: live.referralStats, weeklyVideo: live.weeklyVideo }
  }, [loading, live.points, live.referralStats, live.weeklyVideo]) // eslint-disable-line react-hooks/exhaustive-deps
  const snap = loading ? c?.snap : null
  const totals = snap?.totals ?? live.points
  const referralStats = snap?.referralStats ?? live.referralStats
  const weeklyVideo = snap ? snap.weeklyVideo : live.weeklyVideo

  const [history, setHistory] = useState(c?.history ?? [])
  const [permanent, setPermanent] = useState(c?.permanent ?? [])
  const [fetched, setFetched] = useState(!!c?.history)
  const animate = useRef(!c?.history).current

  /* Historique + vidéos permanentes chargés ENSEMBLE, puis mis en cache (revalidation après 60 s) */
  useEffect(() => {
    if (!uid) return
    const k = bucket(uid)
    if (k.history && k.permanent && Date.now() - k.at < STALE_MS) return
    let alive = true
    Promise.all([dashboardService.getPointsHistory(uid, 50), dashboardService.getPermanentVideos()])
      .then(([h, p]) => {
        k.history = h.data || []; k.permanent = p.data || []; k.at = Date.now()
        if (alive) { setHistory(k.history); setPermanent(k.permanent) }
      })
      .catch(() => {})
      .finally(() => { if (alive) setFetched(true) })
    return () => { alive = false }
  }, [uid])

  const ready = (!loading || !!snap) && fetched

  const today = new Date()
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i).toDateString()
    return history.filter(t => new Date(t.date).toDateString() === day).reduce((sum, t) => sum + (Number(t.montant) || 0), 0)
  })

  const data = {
    points: totals.total, agc: null, link: null, missions: [], week,
    network: [referralStats.direct, referralStats.indirect],
    videos: [weeklyVideo, ...permanent].filter(Boolean).map(v => [v.titre, v.type === 'hebdomadaire' ? 'Hebdomadaire' : 'Permanente', v.id, v.thumbnail_url, v.duree]),
    history: history.slice(0, 3).map(t => [t.id, t.video_watches?.video?.titre || t.source_type || t.categorie, `${t.montant > 0 ? '+' : ''}${fmt(Number(t.montant) || 0)} pts`]),
  }
  const [copied, setCopied] = useState('')
  const points = useCount(ready ? data.points : 0, animate)

  /* Nom : le champ réel est `nom_complet` (cf. authService.signUp) */
  const rawName =
    profile?.nom_complet ||
    profile?.nom ||
    user?.user_metadata?.nom_complet ||
    user?.user_metadata?.nom ||
    user?.email?.split('@')[0] ||
    ''
  const name = rawName.split(' ')[0]

  const hour = new Date().getHours()
  const done = data.missions.filter(m => m[2]).length
  const max = Math.max(1, ...data.week)
  const weekTotal = data.week.reduce((a, b) => a + b, 0)
  const noWeekData = ready && weekTotal === 0
  const hasMissions = data.missions.length > 0

  const tip = weeklyVideo
    ? {
        title: 'Votre prochaine étape',
        text: 'La vidéo de la semaine est disponible : regardez-la pour gagner des points.',
        to: PLAY(weeklyVideo.id),
        cta: 'Regarder la vidéo',
        features: [
          'Points crédités instantanément',
          'Contenu exclusif hebdomadaire',
          weeklyVideo.duree ? `Durée ${weeklyVideo.duree}` : 'Disponible dès maintenant',
        ],
      }
    : data.network[0] === 0
      ? {
          title: 'Invitez votre premier filleul',
          text: 'Chaque personne que vous parrainez agrandit votre réseau et vos points.',
          to: R.network,
          cta: 'Voir mon réseau',
          features: [
            'Commission sur 2 niveaux',
            'Suivi de votre réseau',
            'Commissions automatiques',
          ],
        }
      : {
          title: 'Continuez sur votre lancée',
          text: 'Une vidéo de plus aujourd’hui, et votre courbe de la semaine grandit.',
          to: R.videos,
          cta: 'Voir les vidéos',
          features: [
            'Vidéos permanentes',
            'Points à chaque visionnage',
            'Conversion dès 10 points',
          ],
        }

  const copy = async () => {
    try { await navigator.clipboard.writeText(data.link); setCopied('Lien copié') }
    catch { setCopied('Copie impossible : sélectionnez le lien') }
  }

  return (
    <main className="me" aria-busy={!ready}>
      <style>{CSS}</style>

      <div className="me-stage">
        <header className="me-hello">
          <h1>{hour >= 5 && hour < 18 ? 'Bonjour' : 'Bonsoir'}{name && `, ${name}`}.</h1>
          <p>{!ready ? 'Chargement de votre espace…' : weeklyVideo ? 'Vidéo de la semaine disponible.' : 'Votre activité du jour.'}</p>
          {error && <small>Certaines données n’ont pas pu être chargées.</small>}
        </header>

        <section className="me-wallet">
          <div>
            <p>Vos points</p>
            {ready
              ? <strong className="me-fade">{fmt(points)}<span> pts</span></strong>
              : <strong aria-hidden="true"><span className="me-sk me-sk-num" /></strong>}
            {data.agc != null && <p>Wallet : <b>{fmt(data.agc)} AGC</b></p>}
            <div className="me-actions">
              <Link to={R.wallet} className="me-btn">Convertir</Link>
              <Link to={R.wallet} className="me-btn white">
                Détails
                <Icon name="arrowUpRight" size={16} stroke={2.2} />
              </Link>
            </div>
          </div>
          <figure>
            {!ready ? (
              <div className="me-chart me-chart--sk" aria-hidden="true">
                {SK_BARS.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 110}ms` }} />)}
              </div>
            ) : noWeekData ? (
              <div className="me-fade">
                <div className="me-ghost" aria-hidden="true">
                  {GHOST_BARS.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
                </div>
                <p className="me-ghost-title" role="status">Aucune donnée historique sur 7 jours</p>
              </div>
            ) : (
              <div className="me-fade">
                <div className="me-chart" role="img" aria-label={`Points des 7 derniers jours : ${data.week.join(', ')}`}>
                  {data.week.map((v, i) => <i key={i} style={{ height: `${(v / max) * 100}%`, animationDelay: `${i * 60}ms` }} />)}
                </div>
                <figcaption>+{fmt(weekTotal)} points en 7 jours</figcaption>
              </div>
            )}
          </figure>
        </section>
      </div>

      <div className="me-sheet">
        <nav className="me-dock" aria-label="Raccourcis">
          {SHORTCUTS.map(([icon, label, key]) => <Link key={key} to={R[key]}><i><Icon name={icon} size={32} /></i><span>{label}</span></Link>)}
        </nav>

        <div className="me-grid">
          {hasMissions && <section className="me-card wide">
            <Head title="Mes missions du jour" to={R.missions} more="Tout voir" />
            <div className="me-progress"><i style={{ width: `${(done / (data.missions.length || 1)) * 100}%` }} /></div>
            <p>{done} sur {data.missions.length} terminées</p>
            {data.missions.map(([title, pts, ok, key]) => (
              <Link key={title} to={R[key] || R.missions} className={`me-row${ok ? ' ok' : ''}`}>
                <i aria-hidden="true">{ok && <Icon name="check" size={14} stroke={3} />}</i><span>{title}</span><b>{ok ? 'Fait' : `+${pts} pts`}</b>
              </Link>
            ))}
          </section>}

          <section className={`me-card me-net${hasMissions ? '' : ' me-full'}`}>
            <Head title="Votre équipe" to={R.network} more="Gérer" />
            <div className="me-levels">
              {data.network.map((n, i) => (
                <div key={i}>
                  {ready ? <strong className="me-fade">{n}</strong> : <strong aria-hidden="true"><span className="me-sk me-sk-n" /></strong>}
                  {i ? 'au niveau 2' : 'filleuls directs'}
                </div>
              ))}
            </div>
            {data.link && <>
              <code>{data.link}</code>
              <button type="button" onClick={copy}>Copier mon lien d’invitation</button>
              <p aria-live="polite">{copied}</p>
            </>}
          </section>

          <section className="me-full">
            <Head title="Regardez. Gagnez." to={R.videos} more="Tout voir" />
            <div className="me-rail">
              {ready ? data.videos.map(([title, type, id, thumb, duree]) => (
                <Link key={id} to={PLAY(id)} className="me-video me-fade">
                  <VideoThumb src={thumb} duree={duree} />
                  <strong>{title}</strong>{type}
                </Link>
              )) : [0, 1, 2].map(i => (
                <div key={i} className="me-video" aria-hidden="true">
                  <div className="me-sk me-sk-thumb" />
                  <span className="me-sk me-sk-line" />
                </div>
              ))}
            </div>
          </section>

          <section className="me-shop wide">
            <h2>Votre boutique.<br />Votre nom dessus.</h2>
            <p>Choisissez les produits, partagez le lien, suivez chaque commission.</p>
            <SmartLink to={R.vendeur} className="me-btn light">Ouvrir ma boutique</SmartLink>
          </section>

          <section className="me-card">
            <Head title="Derniers gains" to={R.wallet} more="Historique" />
            {ready
              ? data.history.map(([id, label, value]) => <div key={id} className="me-row me-fade"><span>{label}</span><b>{value}</b></div>)
              : [0, 1, 2].map(i => <div key={i} className="me-row" aria-hidden="true"><span className="me-sk me-sk-line" /><span className="me-sk me-sk-pts" /></div>)}
          </section>

          <section className="me-full">
            <Head title="Voyez plus grand" to={R.elearning} more="Explorer" />
            <div className="me-services">
              {SERVICES.map(([title, text, key, bg, accent]) => (
                <SmartLink key={key} to={R[key]} className="me-svc" style={{ '--svc-bg': bg, '--svc-accent': accent }}>
                  <div className="me-svc-top">
                    <span className="me-svc-pattern" aria-hidden="true">{SVC_PATTERNS[key]}</span>
                    <h3>{title}</h3>
                  </div>
                  <div className="me-svc-bottom">
                    <p>{text}</p>
                    <span className="me-svc-cta">
                      Voir l’offre
                      <Icon name="arrowUpRight" size={14} stroke={2.2} />
                    </span>
                  </div>
                </SmartLink>
              ))}
            </div>
          </section>

          <Ambassadeur nom={name} lien={data.link} to={R.visuals} />

          {ready && (
            <aside className="me-tip me-full me-fade">
              <div className="me-tip-head">
                <span className="me-tip-tag"><Icon name="spark" size={11} stroke={2.2} />Prochaine étape</span>
                <h2>{tip.title}</h2>
                <p>{tip.text}</p>
              </div>
              <div className="me-tip-body">
                <ul className="me-tip-list">
                  {tip.features.map((f, i) => (
                    <li key={i}>
                      <span className="me-tip-check"><Icon name="check" size={11} stroke={3.2} /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to={tip.to} className="me-btn blue">
                  {tip.cta}
                  <Icon name="arrow" size={17} stroke={2.2} />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>
    </main>
  )
}


const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap');
.me{--ink:#140E2B;--violet:#6C3FC8;--orange:#FF9410;--night:#0F0826;--mist:#F3F0FA;max-width:1180px;margin:auto;background:var(--mist);color:var(--ink);font-family:'Bricolage Grotesque',system-ui,sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;overflow:hidden}
.me *{box-sizing:border-box;margin:0;padding:0}
.me a{color:inherit;text-decoration:none}
.me a,.me button{touch-action:manipulation;transition:transform .2s cubic-bezier(.3,.7,.4,1)}
.me a:active,.me button:active{transform:scale(.96)}
.me a:focus-visible,.me button:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
.me svg{display:block;flex-shrink:0}
.me h1,.me h2{font-weight:800;font-stretch:85%;letter-spacing:-.035em;line-height:1}
.me h1{font-size:clamp(22px,4.5vw,28px);letter-spacing:-.02em;line-height:1.15}
.me h2{font-size:clamp(28px,4.5vw,40px)}
.me h3{font-size:20px;letter-spacing:-.02em;line-height:1.1}

/* ── Zone haute : padding pour le header pilule ── */
.me-stage{position:relative;padding:74px 20px 24px;background:radial-gradient(90% 100% at 0% 0%, #F7F4FF 0%, transparent 55%)}
.me-hello p{margin-top:8px;font-size:15px;max-width:36ch;line-height:1.4;opacity:.7}
.me-hello small{display:inline-block;margin-top:10px;padding:5px 12px;border-radius:99px;background:#fff0d9;color:var(--ink);font-size:12px}

/* ── Carte solde : SEULE zone sombre de l'accueil ── */
.me-wallet{display:grid;gap:24px;margin-top:24px;padding:24px;border-radius:28px;
  background:radial-gradient(120% 120% at 0% 0%, #2A1A5E 0%, #1d1140 40%, var(--night) 100%);
  color:#ededf3;box-shadow:0 24px 48px -24px rgba(15,8,38,.45)}
.me-wallet p{font-size:15px;opacity:.75}
.me-wallet strong{display:block;font-size:clamp(56px,12vw,88px);font-weight:800;font-stretch:75%;letter-spacing:-.04em;line-height:.95;font-variant-numeric:tabular-nums;color:#fff}
.me-wallet strong span{font-size:16px;letter-spacing:0;color:var(--orange);margin-left:6px}
.me-actions{display:flex;gap:10px;margin-top:22px}
.me .me-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:0 24px;border-radius:18px;background:var(--orange);color:var(--ink);font-weight:800;font-size:16px}
.me-actions .me-btn{flex:1;max-width:240px}
.me .me-btn.white{background:#fff;color:var(--ink)}
.me .me-btn.light{background:#fff}
.me .me-btn.blue{background:var(--ink);color:#fff}
.me-chart,.me-ghost{display:flex;align-items:flex-end;gap:8px;height:84px}
.me-chart i,.me-ghost i{flex:1;min-height:8px;border-radius:8px;background:#ffffff30;transform-origin:bottom;animation:me-grow .8s cubic-bezier(.2,.8,.2,1) backwards}
.me-chart i:last-child{background:var(--orange);box-shadow:0 0 24px #ff941088}
.me-wallet figcaption,.me-wallet .me-ghost-title{margin-top:10px;font-size:13px;opacity:.7}

/* ── Sheet : juste du padding, le fond est déjà le mist de la page ── */
.me-sheet{padding:8px 16px 0}

.me-dock{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 4px;padding:10px 0 6px}
.me-dock a{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;font-weight:700}
.me-dock i{display:grid;place-items:center;width:72px;height:72px;border-radius:24px;background:linear-gradient(150deg,#8456e0,#3a1d86);color:#fff;box-shadow:inset 0 1px 0 #ffffff55,0 12px 20px -10px #4a26a8}
.me-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:18px}
.me-grid > :last-child{margin-bottom:0}
.me-card{padding:22px;border-radius:30px;background:#fff}
.me-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:16px}
.me .me-head a{font-size:14px;font-weight:700;color:var(--violet);white-space:nowrap}
.me-full{margin:18px 0;min-width:0}
.me-progress{height:10px;border-radius:9px;background:var(--mist);overflow:hidden;margin-bottom:8px}
.me-progress i{display:block;height:100%;background:var(--violet)}
.me-row{display:flex;align-items:center;gap:12px;padding:15px 0;border-top:1px solid #eeebf6}
.me-row>i{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid #cfc9e6}
.me-row.ok>i{background:#067647;color:#fff}
.me-row span{flex:1}
.me-row b{white-space:nowrap;color:var(--violet)}
.me-levels{display:grid;grid-template-columns:1.3fr 1fr;gap:10px}
.me-levels div{padding:18px;border-radius:22px;background:var(--mist);font-size:14px}
.me-levels div:first-child{background:var(--ink);color:#fff}
.me-levels strong{display:block;font-size:64px;font-stretch:75%;line-height:1}
.me-net code{display:block;margin:12px 0;font-size:12px;overflow-wrap:anywhere}
.me-net button{width:100%;min-height:52px;border:0;border-radius:18px;background:var(--violet);color:#fff;font:800 15px 'Bricolage Grotesque',sans-serif}

.me-rail,.me-posters{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-inline:-16px;padding:4px 16px 8px;scroll-padding-inline:16px;gap:12px}
.me-video{flex:0 0 min(82%,320px);scroll-snap-align:start;font-size:13px;color:#6b6684}
.me-thumb{position:relative;display:grid;place-items:center;overflow:hidden;aspect-ratio:4/3;border-radius:28px;background:linear-gradient(140deg,#6C3FC8,#140E2B);color:#fff;margin-bottom:12px}
.me-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}
.me-thumb img.on{opacity:1}
.me-dur{position:absolute;right:12px;bottom:12px;padding:5px 9px;border-radius:9px;background:#000b;color:#fff;font-size:12px}
.me-video strong{display:block;font-size:19px;line-height:1.2;color:var(--ink)}

.me-shop{padding:34px 26px;border-radius:34px;background:radial-gradient(circle at 100% 100%,#ffbf4d,transparent 55%),linear-gradient(150deg,#ff9410,#f4600a)}
.me-shop h2{font-size:clamp(42px,9vw,64px)}
.me-shop p{margin:14px 0 24px;max-width:34ch;font-size:16px;line-height:1.45}

.me-amb{margin-inline:-16px;padding:44px 16px 30px;background:var(--night);color:#fff;text-align:center}
.me-amb>h2{font-size:clamp(40px,9vw,64px)}
.me-amb>p{margin:12px auto 0;max-width:36ch;line-height:1.45;opacity:.8}
.me-amb .me-posters{margin-top:18px;padding-block:22px;gap:14px;text-align:left}
.me-posters button{flex:0 0 min(58%,220px);aspect-ratio:9/16;scroll-snap-align:center;display:flex;flex-direction:column;justify-content:space-between;padding:18px;border:0;border-radius:26px;color:#fff;font:inherit;text-align:left;box-shadow:inset 0 0 0 1px #ffffff33,0 24px 30px -18px #000}
.me-posters button:nth-child(odd){rotate:-3deg}
.me-posters button:nth-child(even){rotate:3deg}
.me-posters strong{font-size:32px;font-stretch:80%;line-height:1;white-space:pre-line}
.me-posters span{padding:12px;border-radius:14px;background:#fff;color:var(--ink);text-align:center;font-weight:800;font-size:14px}
.me .me-amb>a{display:inline-block;margin-top:14px;font-weight:700;color:var(--orange)}

/* ── Services : carte en 2 zones (haut clair + motifs, bas coloré + texte + CTA) ── */
.me-services{display:grid;grid-template-columns:1fr;gap:14px}
.me-svc{display:flex;flex-direction:column;border-radius:24px;overflow:hidden;
  border:2px solid var(--svc-accent);background:#fff}
.me-svc-top{position:relative;padding:20px 22px 24px;background:#fff;min-height:130px;
  display:flex;align-items:flex-end;overflow:hidden}
.me-svc-pattern{position:absolute;top:50%;right:-24px;transform:translateY(-50%);
  height:150%;width:68%;color:var(--svc-accent);opacity:.7;pointer-events:none}
.me-svc-pattern svg{width:100%;height:100%;display:block}
.me-svc-top h3{position:relative;z-index:1;font-size:20px;letter-spacing:-.02em;line-height:1.1;color:var(--ink)}
.me-svc-bottom{padding:16px 22px 20px;background:var(--svc-bg);display:flex;flex-direction:column;align-items:flex-start;gap:14px}
.me-svc-bottom p{font-size:13.5px;line-height:1.5;color:var(--ink);opacity:.85}
.me-svc-cta{display:inline-flex;align-items:center;gap:6px;padding:10px 16px;border-radius:99px;
  background:var(--svc-accent);color:#fff;font-size:13px;font-weight:700;letter-spacing:.01em}
.me-svc:hover .me-svc-cta{transform:translateY(-1px)}

.me-tip{border-radius:34px;padding:28px 24px;background:#fff}
.me-tip-tag{display:none}
.me-tip-head p{margin-top:10px;line-height:1.45;color:#5b5675}
.me-tip-list{list-style:none;display:grid;gap:10px;margin:20px 0}
.me-tip-list li{display:flex;align-items:center;gap:10px;font-weight:600;font-size:14px}
.me-tip-check{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--violet);color:#fff}
.me-tip-body .me-btn{width:100%}

.me-sk{display:block;border-radius:14px;background:linear-gradient(90deg,#e9e5f4 30%,#f9f8fd 50%,#e9e5f4 70%);background-size:200% 100%;animation:me-shimmer 1.6s linear infinite}
.me-wallet .me-sk{background-color:#ffffff1f;background-image:none}
.me-sk-num{width:200px;height:.8em}.me-sk-n{width:44px;height:56px}.me-sk-thumb{aspect-ratio:4/3;border-radius:28px;margin-bottom:12px}.me-sk-line{height:14px;width:70%}.me-sk-pts{width:64px;height:14px}
.me-fade{animation:me-fade .45s ease both}
@keyframes me-grow{from{transform:scaleY(0)}}
@keyframes me-shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
@keyframes me-fade{from{opacity:0}}

@media(min-width:640px){
  .me-services{grid-template-columns:repeat(2,1fr)}
}
@media(min-width:760px){
  .me-stage{padding:82px 48px 32px}
  .me-sheet{padding:8px 32px 0}
  .me-wallet{grid-template-columns:1.3fr 1fr;align-items:end}
  .me-dock{grid-template-columns:repeat(6,1fr)}
  .me-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .me-grid .wide{grid-column:span 2}
  .me-grid .me-full{grid-column:1/-1}
  .me-posters{justify-content:center}
}
@media(prefers-reduced-motion:reduce){.me *{animation:none!important;transition:none!important}}
`