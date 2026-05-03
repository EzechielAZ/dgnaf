import React from 'react'
import { Link } from 'react-router-dom'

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

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IconArrow = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
)

export default function Footer() {
  return (
    <>
      <style>{CSS}</style>
      <footer className="ft-root">

        {/* Shimmer top line */}
        <div className="ft-top-line" />

        {/* ── Main grid ── */}
        <div className="ft-inner">

          {/* Brand */}
          <div className="ft-brand">
            <Link to="/" className="ft-logo">
              <div className="ft-logo-mark">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <span className="ft-logo-text">
                AFRIGNITY Market<span className="ft-logo-dot">.</span>
              </span>
            </Link>
            <p className="ft-tagline">
              Plateforme communautaire pour gagner des points, parrainer vos proches et découvrir nos produits.
            </p>

            {/* Status badges */}
            <div className="ft-badges">
              <span className="ft-badge ft-badge-violet">
                <span className="ft-badge-dot ft-badge-dot-violet" />
                Premium
              </span>
              <span className="ft-badge ft-badge-orange">
                <span className="ft-badge-dot ft-badge-dot-orange" />
                Communauté
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="ft-col">
            <p className="ft-col-title">Navigation</p>
            <div className="ft-col-sep" />
            <ul className="ft-links">
              {NAV_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="ft-link">
                    <span className="ft-link-icon"><IconArrow /></span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Outils */}
          <div className="ft-col">
            <p className="ft-col-title">Outils</p>
            <div className="ft-col-sep" />
            <ul className="ft-links">
              {TOOLS_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="ft-link">
                    <span className="ft-link-icon"><IconArrow /></span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Légal */}
          <div className="ft-col">
            <p className="ft-col-title">Légal</p>
            <div className="ft-col-sep" />
            <ul className="ft-links">
              {LEGAL_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="ft-link">
                    <span className="ft-link-icon"><IconArrow /></span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* ── Bottom bar ── */}
        <div className="ft-bottom-sep" />
        <div className="ft-bottom">
          <p className="ft-copy">
            © {new Date().getFullYear()}&nbsp;
            <strong>DGNAF</strong>.
            Tous droits réservés.
          </p>
          <p className="ft-made">
            Conçu avec soin au&nbsp;<strong>Bénin</strong>.
          </p>
        </div>

      </footer>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800&family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes ft-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.25;transform:scale(.5)} }

  /* ── Root ─────────────────────────────────────────────────── */
  .ft-root {
    position: relative;
    background: #040210;
    font-family: 'Bricolage Grotesque', sans-serif;
    overflow: hidden;
  }

  /* Grille de fond identique au DS */
  .ft-root::after {
    content: '';
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(108,63,200,0.018) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.018) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none; z-index: 0;
  }

  /* Shimmer top line */
  .ft-top-line {
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(108,63,200,0.35) 30%,
      rgba(249,115,22,0.25) 60%,
      transparent 100%
    );
  }

  /* ── Inner grid ───────────────────────────────────────────── */
  .ft-inner {
    position: relative; z-index: 1;
    max-width: 1280px; margin: 0 auto;
    padding: 52px 28px 40px;
    display: grid;
    grid-template-columns: 1.6fr 1fr 1fr 1fr;
    gap: 48px;
  }

  /* ── Brand ────────────────────────────────────────────────── */
  .ft-brand { display: flex; flex-direction: column; gap: 14px; }

  .ft-logo {
    display: inline-flex; align-items: center; gap: 9px;
    text-decoration: none; width: fit-content;
  }

  .ft-logo-mark {
    width: 32px; height: 32px;
    background: linear-gradient(135deg, rgba(108,63,200,0.6), rgba(43,111,232,0.6));
    border: 1px solid rgba(108,63,200,0.35);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.75);
    box-shadow: 0 0 16px rgba(108,63,200,0.25);
    flex-shrink: 0;
  }

  .ft-logo-text {
    font-family: 'Orbitron', monospace;
    font-size: 17px; font-weight: 800;
    color: #fff; letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .ft-logo-dot { color: #F97316; }

  .ft-tagline {
    font-size: 12.5px;
    color: rgba(255,255,255,0.24);
    line-height: 1.7;
    max-width: 220px;
    font-weight: 400;
  }

  /* Badges */
  .ft-badges { display: flex; gap: 7px; margin-top: 2px; }

  .ft-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 9px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.06em;
    border-radius: 4px; padding: 3px 9px; line-height: 1;
  }
  .ft-badge-violet {
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
  }
  .ft-badge-orange {
    color: #FB923C;
    background: rgba(249,115,22,0.07);
    border: 1px solid rgba(249,115,22,0.16);
  }

  .ft-badge-dot {
    width: 4px; height: 4px; border-radius: 50%;
    animation: ft-pulse 2.5s ease infinite; flex-shrink: 0;
  }
  .ft-badge-dot-violet { background: #6C3FC8; box-shadow: 0 0 4px rgba(108,63,200,0.8); }
  .ft-badge-dot-orange { background: #F97316; box-shadow: 0 0 4px rgba(249,115,22,0.8); }

  /* ── Columns ──────────────────────────────────────────────── */
  .ft-col { display: flex; flex-direction: column; }

  .ft-col-title {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.1em; text-transform: uppercase;
    color: rgba(255,255,255,0.22);
    margin-bottom: 10px;
  }

  .ft-col-sep {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin-bottom: 14px;
  }

  .ft-links {
    list-style: none; padding: 0; margin: 0;
    display: flex; flex-direction: column; gap: 2px;
  }

  .ft-link {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 12.5px; font-weight: 500;
    color: rgba(255,255,255,0.28);
    text-decoration: none;
    padding: 5px 6px; border-radius: 6px;
    transition: background 0.14s, color 0.14s;
    letter-spacing: 0.005em;
  }
  .ft-link:hover {
    color: rgba(255,255,255,0.72);
    background: rgba(255,255,255,0.04);
  }
  .ft-link:hover .ft-link-icon { color: #6C3FC8; transform: translateX(2px); }

  .ft-link-icon {
    display: flex; color: rgba(108,63,200,0.3);
    transition: color 0.14s, transform 0.14s;
    flex-shrink: 0;
  }

  /* ── Bottom bar ───────────────────────────────────────────── */
  .ft-bottom-sep {
    position: relative; z-index: 1;
    max-width: 1280px; margin: 0 auto;
    height: 1px;
    background: rgba(255,255,255,0.05);
  }

  .ft-bottom {
    position: relative; z-index: 1;
    max-width: 1280px; margin: 0 auto;
    padding: 18px 28px;
    display: flex; align-items: center;
    justify-content: space-between; gap: 12px;
    flex-wrap: wrap;
  }

  .ft-copy {
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.14);
    letter-spacing: 0.03em;
  }
  .ft-copy strong {
    color: rgba(255,255,255,0.28);
    font-weight: 700;
  }

  .ft-made {
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.1);
    letter-spacing: 0.03em;
  }
  .ft-made strong {
    color: rgba(255,255,255,0.22);
    font-weight: 700;
  }

  /* ── Responsive ───────────────────────────────────────────── */
  @media (max-width: 1024px) {
    .ft-inner {
      grid-template-columns: 1fr 1fr 1fr;
      gap: 32px;
    }
    .ft-brand { grid-column: 1 / -1; flex-direction: row; align-items: flex-start; gap: 40px; }
    .ft-tagline { max-width: 280px; }
  }

  @media (max-width: 768px) {
    .ft-inner {
      grid-template-columns: 1fr 1fr;
      gap: 28px; padding: 36px 20px 28px;
    }
    .ft-brand { grid-column: 1 / -1; flex-direction: column; gap: 14px; }
    .ft-bottom { padding: 16px 20px; }
  }

  @media (max-width: 480px) {
    .ft-inner { grid-template-columns: 1fr; padding: 28px 16px 24px; }
    .ft-brand { grid-column: auto; }
    .ft-bottom { padding: 14px 16px; flex-direction: column; align-items: flex-start; gap: 6px; }
  }
`