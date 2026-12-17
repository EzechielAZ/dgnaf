import React from 'react'
import { Link } from 'react-router-dom'
import logo from '../../../assets/logo.svg'

const NAV_LINKS = [
  { to: '/dashboard',   label: 'Dashboard' },
  { to: '/videos',      label: 'Vidéos' },
  { to: '/boutique',    label: 'Boutique' },
  { to: '/parrainage',  label: 'Parrainage' },
  { to: '/commissions', label: 'Commissions' },
  { to: '/marketing',   label: 'Ressources' },
]

const TOOLS_LINKS = [
  { to: '/panier',      label: 'Panier' },
  { to: '/chatbot',     label: 'Assistant IA' },
  { to: '/support',     label: 'Support' },
  { to: '/parametres',  label: 'Paramètres' },
]

const LEGAL_LINKS = [
  { to: '/mentions-legales', label: 'Mentions légales' },
  { to: '/confidentialite',  label: 'Confidentialité' },
  { to: '/login',            label: 'Connexion' },
  { to: '/register',         label: 'Inscription' },
]

const COLUMNS = [
  { id: 'navigation', title: 'Navigation', links: NAV_LINKS },
  { id: 'outils',     title: 'Outils',     links: TOOLS_LINKS },
  { id: 'legal',      title: 'Légal',      links: LEGAL_LINKS },
]

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IconArrow = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

export default function Footer() {
  return (
    <>
      <style>{CSS}</style>
      <footer className="ftr-root">

        {/* ── Grille principale ── */}
        <div className="ftr-container ftr-inner">

          {/* Marque */}
          <div className="ftr-brand">
            <Link to="/" className="ftr-logo" aria-label="Afrignity Market — Accueil">
              <img src={logo} alt="" className="ftr-logo-img" />
              <span className="ftr-logo-text">Afrignity Market</span>
            </Link>
            <p className="ftr-tagline">Your marketplace where we grow together !</p>
          </div>

          {/* Colonnes de liens */}
          {COLUMNS.map(({ id, title, links }) => (
            <nav key={id} className="ftr-col" aria-labelledby={`ftr-${id}`}>
              <div className="ftr-col-head">
                <h2 id={`ftr-${id}`} className="ftr-col-title">{title}</h2>
                <span className="ftr-col-line" aria-hidden="true" />
              </div>
              <ul className="ftr-links">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="ftr-link">
                      <span className="ftr-link-icon"><IconArrow /></span>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

        </div>

        {/* ── Barre du bas ── */}
        <div className="ftr-container ftr-bottom">
          <p className="ftr-copy">
            © {new Date().getFullYear()} <strong>Afrignity</strong>. Tous droits réservés.
          </p>
          <p className="ftr-made">
            Conçu avec soin au <strong>Bénin</strong>.
          </p>
        </div>

      </footer>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&display=swap');

  .ftr-root {
    --vx-ink: #140E2B;
    --vx-text-2: #52525B;
    --vx-text-3: #A1A1AA;
    --vx-line: #DDD9E6;
    --vx-line-2: #D4D4D8;
    --vx-fill: #F0EDF7;
    --vx-card: #FFFFFF;

    --ftr-pad: clamp(16px, 4vw, 40px);
    background: var(--vx-card);
    border-top: 1px solid var(--vx-line);
    font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    color: var(--vx-ink);
    -webkit-font-smoothing: antialiased;
  }

  .ftr-container {
    max-width: 1280px;
    margin: 0 auto;
    padding-inline: var(--ftr-pad);
  }

  /* ── Grille ── */
  .ftr-inner {
    display: grid;
    grid-template-columns: 1.6fr 1fr 1fr 1fr;
    gap: 48px;
    padding-top: 52px;
    padding-bottom: 40px;
  }

  /* ── Marque ── */
  .ftr-brand { display: flex; flex-direction: column; gap: 14px; }
  .ftr-logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    width: fit-content;
    border-radius: 8px;
    color: var(--vx-ink);
    text-decoration: none;
  }
  .ftr-logo:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 4px; }
  .ftr-logo-img { height: 26px; width: auto; display: block; flex-shrink: 0; filter: brightness(0); }
  .ftr-logo-text {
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
  .ftr-tagline {
    margin: 0;
    max-width: 26ch;
    font-size: 13.5px;
    line-height: 1.6;
    color: var(--vx-text-2);
  }

  /* ── Colonnes ── */
  .ftr-col { display: flex; flex-direction: column; gap: 14px; }
  .ftr-col-head { display: flex; align-items: center; gap: 12px; min-height: 24px; }
  .ftr-col-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.015em;
    white-space: nowrap;
  }
  .ftr-col-line { flex: 1; height: 1px; background: var(--vx-line); }

  .ftr-links {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ftr-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px 6px 6px;
    margin-left: -6px;
    border-radius: 8px;
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: -0.005em;
    color: var(--vx-text-2);
    text-decoration: none;
    transition: background 150ms, color 150ms;
  }
  .ftr-link:hover { background: var(--vx-fill); color: var(--vx-ink); }
  .ftr-link:focus-visible { outline: 2px solid var(--vx-ink); outline-offset: 2px; }

  .ftr-link-icon {
    display: flex;
    flex-shrink: 0;
    color: var(--vx-text-3);
    transition: color 150ms, transform 150ms;
  }
  .ftr-link:hover .ftr-link-icon { color: var(--vx-ink); transform: translateX(2px); }

  /* ── Barre du bas ── */
  .ftr-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding-top: 18px;
    padding-bottom: 22px;
    border-top: 1px solid var(--vx-line);
  }
  .ftr-copy,
  .ftr-made {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--vx-text-2);
  }
  .ftr-copy strong,
  .ftr-made strong { font-weight: 600; color: var(--vx-ink); }

  /* ── Responsive ── */
  @media (max-width: 1024px) {
    .ftr-inner { grid-template-columns: 1fr 1fr 1fr; gap: 32px; }
    .ftr-brand { grid-column: 1 / -1; }
  }
  @media (max-width: 768px) {
    .ftr-inner { grid-template-columns: 1fr 1fr; gap: 28px; padding-top: 36px; padding-bottom: 28px; }
  }
  @media (max-width: 480px) {
    .ftr-inner { grid-template-columns: 1fr; padding-top: 28px; padding-bottom: 24px; }
    .ftr-brand { grid-column: auto; }
    .ftr-bottom { flex-direction: column; align-items: flex-start; gap: 4px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .ftr-link,
    .ftr-link-icon { transition: none; }
    .ftr-link:hover .ftr-link-icon { transform: none; }
  }
`