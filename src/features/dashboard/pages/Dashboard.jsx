// ========== ACCUEIL / HOME — Afrignity (Institutional Modern, 2026) ==========
// Hero refait pour matcher la maquette n°1 (mobile 360px de référence + desktop split).
// Header et barre de navigation basse : composants externes, non gérés ici.

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

const IMG_BASE = 'https://pub-1bd4de15235a4c759dc8eef71fecea0b.r2.dev/afrignity-hero-images'
const HERO_WIDTHS = [360, 540, 720, 940]
const heroSet = (ext) =>
  HERO_WIDTHS.map((w) => `${IMG_BASE}/hero-${w}.${ext} ${w}w`).join(', ')
const HERO_SIZES = '(min-width: 900px) 56vw, 100vw'

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible')
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          io.unobserve(entry.target)
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

const PILLARS = [
  {
    index: '01',
    title: 'La connaissance',
    body: 'Des parcours structurés pour comprendre les marchés, le numérique et la création de valeur. Pas de promesses : des compétences.',
  },
  {
    index: '02',
    title: 'Le réseau',
    body: 'Une communauté de pairs qui avancent ensemble. Le parrainage n’est pas un mécanisme : c’est une relation de confiance.',
  },
  {
    index: '03',
    title: 'Le revenu',
    body: 'Des sources de revenus complémentaires, construites sur la durée. La liberté financière commence par la stabilité.',
  },
]

const FIGURES = [
  { value: '14', suffix: 'pays', label: 'présence panafricaine' },
  { value: '120', suffix: 'k', label: 'membres actifs' },
  { value: '94', suffix: '%', label: 'de rétention annuelle' },
]

/* ── Icônes du bandeau (stroke 1.6, 24×24) ─────────────────────────────── */
const svgProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const IconGrowth = () => (
  <svg {...svgProps}>
    <path d="M3 21h18" />
    <path d="M5 21v-5M9.5 21v-8M14 21v-6M18.5 21v-10" />
    <path d="M4 9l4.5-3.5 3.5 2.5L19 3" />
    <path d="M15 3h4v4" />
  </svg>
)

const IconPeople = () => (
  <svg {...svgProps}>
    <circle cx="12" cy="7.5" r="3" />
    <circle cx="4.8" cy="9.5" r="2.2" />
    <circle cx="19.2" cy="9.5" r="2.2" />
    <path d="M6.5 20v-1.5a5.5 5.5 0 0 1 11 0V20" />
    <path d="M1.5 18.5v-1a3.2 3.2 0 0 1 3.2-3.2" />
    <path d="M22.5 18.5v-1a3.2 3.2 0 0 0-3.2-3.2" />
  </svg>
)

const IconAfrica = () => (
  <svg {...svgProps}>
    <path d="M7.5 3.5c1.6-.4 3-.2 4.3.4 1.3-.3 2.6.1 3.5.9 1.2.1 2.3.7 3 1.6.5.7.4 1.5.9 2.2.6.8 1.4 1.3 1.4 2.3 0 .9-.9 1.3-1.3 2-.5.9-.4 2-.9 2.9-.6 1-1.6 1.5-2.2 2.5-.6 1-.5 2.2-1.3 3.1-.8.9-2 .9-2.8.2-.8-.8-.5-2-.9-3-.4-1-1.2-1.7-1.4-2.8-.2-1.2.3-2.3-.1-3.4-.4-1-1.4-1.6-2.3-2.2-1.1-.7-2.5-1.2-3-2.4-.5-1.1 0-2.4.8-3.3 1-1.1 2.3-1.8 3.2-2.4z" />
  </svg>
)

export default function Accueil() {
  const heroRef = useReveal()
  const manifestoRef = useReveal()
  const pillarsRef = useReveal()
  const figuresRef = useReveal()
  const quoteRef = useReveal()
  const ctaRef = useReveal()

  return (
    <>
      <style>{CSS}</style>

      <div className="af-root">
        {/* ══ HERO ══════════════════════════════════════════════════════════ */}
        <section className="af-hero" aria-labelledby="af-hero-title" ref={heroRef}>
          <div className="af-hero-media" aria-hidden="true">
            <picture>
              <source type="image/avif" srcSet={heroSet('avif')} sizes={HERO_SIZES} />
              <source type="image/webp" srcSet={heroSet('webp')} sizes={HERO_SIZES} />
              <img
                src={`${IMG_BASE}/hero-720.jpg`}
                srcSet={heroSet('jpg')}
                sizes={HERO_SIZES}
                width={940}
                height={1672}
                alt=""
                loading="eager"
                fetchpriority="high"
                decoding="async"
              />
            </picture>
            <div className="af-hero-veil" />
          </div>

          <div className="af-hero-inner">
            <div className="af-hero-content">
              <p className="af-eyebrow af-reveal">
                <span className="af-eyebrow-line" />
                Afrignity — Mouvement panafricain
              </p>

              <h1 id="af-hero-title" className="af-hero-title af-reveal">
                La liberté financière n’est pas un <span className="af-accent">privilège.</span>
              </h1>

              <p className="af-dignity af-reveal">C’est une dignité.</p>

              <p className="af-hero-sub af-reveal">
                Nous construisons les outils, les compétences et le réseau
                qui permettent à chaque Africain de reprendre la main
                sur son avenir économique.
              </p>

              <div className="af-hero-actions af-reveal">
                <Link to="/videos" className="af-btn af-btn-primary">
                  Découvrir le programme
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <a href="#manifeste" className="af-btn af-btn-ghost">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 4.5v15l12-7.5z" />
                  </svg>
                  Lire le manifeste
                </a>
              </div>
            </div>

            <ul className="af-hero-strip af-reveal">
              <li>
                <IconGrowth />
                <span>Innover<br />ensemble</span>
              </li>
              <li>
                <IconPeople />
                <span>Bâtir l’Afrique<br />de demain</span>
              </li>
              <li>
                <IconAfrica />
                <span>Pour une Afrique<br />plus forte</span>
              </li>
            </ul>
          </div>
        </section>

        {/* ══ MANIFESTE ══════════════════════════════════════════════════════ */}
        <section id="manifeste" className="af-manifesto" ref={manifestoRef}>
          <div className="af-container af-reveal">
            <p className="af-section-label">Manifeste</p>
            <p className="af-manifesto-text">
              L’Afrique n’a pas besoin de charité. Elle a besoin d’infrastructures
              de confiance, de compétences transférées et de capitaux qui restent.
              <strong> Afrignity existe pour cela.</strong>
            </p>
            <p className="af-manifesto-sub">
              Nous ne promettons pas de raccourcis. Nous outillons ceux qui
              construisent — patiemment, proprement, durablement.
            </p>
          </div>
        </section>

        {/* ══ CE QUE NOUS PROPOSONS ══════════════════════════════════════════ */}
        <section id="offre" className="af-pillars" ref={pillarsRef}>
          <div className="af-container">
            <div className="af-pillars-head af-reveal">
              <p className="af-section-label">Ce que nous proposons</p>
              <h2 className="af-section-title">
                Trois piliers.
                <br />
                <em>Une même exigence.</em>
              </h2>
            </div>

            <div className="af-pillars-grid">
              {PILLARS.map((p, i) => (
                <article
                  key={p.index}
                  className="af-pillar af-reveal"
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <span className="af-pillar-index">{p.index}</span>
                  <h3 className="af-pillar-title">{p.title}</h3>
                  <p className="af-pillar-body">{p.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══ PREUVES / CHIFFRES ═════════════════════════════════════════════ */}
        <section id="preuves" className="af-figures" ref={figuresRef}>
          <div className="af-container af-figures-inner af-reveal">
            <p className="af-section-label af-section-label-light">La traction</p>
            <div className="af-figures-grid">
              {FIGURES.map((f) => (
                <div key={f.label} className="af-figure">
                  <span className="af-figure-value">
                    {f.value}
                    <span className="af-figure-suffix">{f.suffix}</span>
                  </span>
                  <span className="af-figure-label">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ CITATION / PREUVE HUMAINE ══════════════════════════════════════ */}
        <section className="af-quote" ref={quoteRef}>
          <div className="af-container af-quote-inner af-reveal">
            <div className="af-quote-portrait">
              <img
                src="https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=800&q=85"
                alt="Portrait de Amina K., membre Afrignity"
                loading="lazy"
              />
            </div>
            <blockquote className="af-quote-text">
              <p>
                « J’ai rejoint Afrignity sans diplôme, avec un téléphone et
                une idée. Deux ans plus tard, je fais vivre quatre personnes.
                Ce n’est pas un miracle — c’est un cadre. »
              </p>
              <footer>
                <cite>Amina K.</cite>
                <span>Membre depuis 2023 · Cotonou, Bénin</span>
              </footer>
            </blockquote>
          </div>
        </section>

        {/* ══ CTA FINAL ══════════════════════════════════════════════════════ */}
        <section className="af-cta" ref={ctaRef}>
          <div className="af-container af-cta-inner af-reveal">
            <p className="af-section-label af-section-label-light">Rejoindre</p>
            <h2 className="af-cta-title">
              Votre indépendance
              <br />
              <em>commence ici.</em>
            </h2>
            <p className="af-cta-sub">
              Pas de promesse. Un cadre, des pairs, et le temps nécessaire
              pour construire quelque chose qui tient.
            </p>
            <Link to="/videos" className="af-btn af-btn-inverse">
              Accéder à mon espace
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>

        {/* ══ FOOTER MINIMAL ═════════════════════════════════════════════════ */}
        <footer className="af-footer">
          <div className="af-container af-footer-inner">
            <span className="af-footer-brand">Afrignity</span>
            <span className="af-footer-copy">
              © {new Date().getFullYear()} — Dignité économique pour l’Afrique.
            </span>
            <div className="af-footer-links">
              <a href="#manifeste">Manifeste</a>
              <a href="#offre">Programme</a>
              <Link to="/videos">Espace membre</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}

const CSS = `
  /* ══ BASE ══════════════════════════════════════════════════════════════ */
  .af-root {
    background: var(--surface-0);
    color: var(--text-primary);
    font-family: var(--font-sans);
    min-height: 100vh;
    overflow-x: hidden;

    /* Réglages liés aux composants externes (à ajuster si besoin) */
    --af-header-h: 0px;      /* mettre 58px si le header est transparent et superposé au hero */
    --af-bottom-nav-h: 56px; /* hauteur de la barre d'onglets basse (mobile) */
  }

  .af-container {
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 clamp(20px, 5vw, 48px);
  }

  .af-section-label {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--text-tertiary);
    margin: 0 0 var(--space-5);
  }
  .af-section-label-light { color: rgba(255,255,255,0.45); }

  .af-section-title {
    font-family: var(--font-display);
    font-size: clamp(32px, 4.4vw, 52px);
    font-weight: 400;
    line-height: 1.06;
    letter-spacing: -0.02em;
    color: var(--text-strong);
    margin: 0;
  }
  .af-section-title em { font-style: italic; color: var(--brand-violet); }

  .af-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 22px;
    border-radius: var(--radius-sm);
    font-size: var(--text-sm);
    font-weight: 600;
    text-decoration: none;
    transition: all var(--duration-base) var(--ease-out);
    border: 1px solid transparent;
  }
  .af-btn-inverse { background: #fff; color: var(--text-strong); }
  .af-btn-inverse:hover { background: var(--brand-violet-soft); }

  /* ══ HERO — mobile first (référence 360 px de large) ═══════════════════ */
  .af-hero {
    --af-night:    #0C0712;
    --af-orange:   #F98A05;
    --af-violet-a: #7530F9;
    --af-violet-b: #6000F0;

    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: calc(100svh - var(--af-bottom-nav-h));
    margin-top: calc(-1 * var(--af-header-h));
    padding: calc(var(--af-header-h) + 24px) 20px 16px;
    overflow: hidden;
    background: var(--af-night);
    isolation: isolate;
  }

  /* Photo : calée à la largeur, remontée de ~9 % comme sur la maquette ;
     le bas est couvert par le dégradé sombre + le bandeau */
  .af-hero-media { position: absolute; inset: 0; z-index: -1; }
  .af-hero-media picture { display: contents; }
  .af-hero-media img {
    position: absolute;
    top: -9%;
    left: 0;
    width: 100%;
    height: 104%;
    object-fit: cover;
    object-position: 75% 0%;
  }
  .af-hero-veil {
    position: absolute; inset: 0;
    background:
      linear-gradient(to top,   rgba(12,7,18,0.96) 0%, rgba(12,7,18,0.78) 18%, rgba(12,7,18,0) 42%),
      linear-gradient(to bottom, rgba(12,7,18,0.70) 0%, rgba(12,7,18,0) 20%),
      linear-gradient(90deg,    rgba(12,7,18,0.72) 0%, rgba(12,7,18,0.38) 48%, rgba(12,7,18,0) 82%);
  }

  .af-hero-inner { position: relative; display: flex; flex-direction: column; }
  .af-hero-content { display: flex; flex-direction: column; align-items: flex-start; }

  /* Eyebrow : trait orange + mono */
  .af-eyebrow {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 22px;
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    line-height: 1;
    color: rgba(255,255,255,0.78);
    white-space: nowrap;
  }
  .af-eyebrow-line {
    flex: none;
    width: 24px; height: 2px;
    border-radius: 2px;
    background: var(--af-orange);
  }

  /* Titre : Bricolage extra-gras, 36 px à 360 px de large */
  .af-hero-title {
    max-width: 11.5em;
    margin: 0 0 12px;
    font-family: var(--font-sans);
    font-size: clamp(32px, 10vw, 44px);
    font-weight: 800;
    line-height: 0.98;
    letter-spacing: -0.03em;
    color: #fff;
    text-wrap: balance;
  }
  .af-accent { color: var(--af-orange); }

  /* Pastille « C'est une dignité. » */
  .af-dignity {
    display: inline-flex;
    align-items: center;
    margin: 0 0 16px;
    padding: 7px 15px 8px;
    border: 2px solid var(--af-orange);
    border-radius: var(--radius-full);
    background: rgba(20, 10, 6, 0.28);
    font-family: var(--font-sans);
    font-size: clamp(17px, 5.3vw, 22px);
    font-style: italic;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.01em;
    color: #fff;
    -webkit-backdrop-filter: blur(3px);
            backdrop-filter: blur(3px);
  }

  .af-hero-sub {
    max-width: 280px;
    margin: 0 0 24px;
    font-size: clamp(12.5px, 3.6vw, 15px);
    line-height: 1.45;
    color: rgba(255,255,255,0.82);
    text-shadow: 0 1px 8px rgba(0,0,0,0.45);
  }

  .af-hero-actions {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    margin: 0 0 36px;
  }

  .af-hero .af-btn {
    height: 38px;
    padding: 0 22px;
    border-radius: var(--radius-full);
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
  }
  .af-hero .af-btn-primary {
    background: linear-gradient(100deg, var(--af-violet-a), var(--af-violet-b));
    color: #fff;
    box-shadow: 0 8px 22px -8px rgba(104, 30, 250, 0.65);
  }
  .af-hero .af-btn-primary:hover { filter: brightness(1.08); }
  .af-hero .af-btn-ghost {
    gap: 10px;
    background: transparent;
    color: #fff;
    border: 1.5px solid rgba(255,255,255,0.78);
  }
  .af-hero .af-btn-ghost:hover { background: rgba(255,255,255,0.08); }

  /* Bandeau verre dépoli */
  .af-hero-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    align-items: center;
    margin: 0;
    padding: 0;
    list-style: none;
    min-height: 74px;
    border-radius: 20px;
    border: 1px solid rgba(255,255,255,0.10);
    background: rgba(16, 9, 22, 0.58);
    -webkit-backdrop-filter: blur(14px);
            backdrop-filter: blur(14px);
  }
  .af-hero-strip li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    padding: 4px 6px;
    text-align: center;
    color: rgba(255,255,255,0.92);
  }
  .af-hero-strip li + li { border-left: 1px solid rgba(255,255,255,0.14); }
  .af-hero-strip svg { width: 22px; height: 22px; }
  .af-hero-strip span {
    font-size: 10.5px;
    line-height: 1.25;
    color: rgba(255,255,255,0.72);
  }

  /* ══ HERO — desktop : texte à gauche, portrait à droite ════════════════ */
  @media (min-width: 900px) {
    .af-hero {
      justify-content: center;
      min-height: min(100svh, 820px);
      padding: calc(var(--af-header-h) + 64px) clamp(32px, 6vw, 96px) 64px;
    }
    .af-hero-media { left: auto; right: 0; width: 56%; }
    .af-hero-media img {
      top: 0; height: 100%;
      object-position: 70% 18%;
    }
    .af-hero-veil {
      background:
        linear-gradient(90deg, var(--af-night) 0%, rgba(12,7,18,0.72) 22%, rgba(12,7,18,0) 58%),
        linear-gradient(to top, rgba(12,7,18,0.75) 0%, rgba(12,7,18,0) 30%);
    }
    .af-hero-inner { max-width: 600px; }

    .af-eyebrow { font-size: 11px; letter-spacing: 0.14em; margin-bottom: 28px; }
    .af-eyebrow-line { width: 32px; }
    .af-hero-title { max-width: 10.5em; font-size: clamp(52px, 5.4vw, 80px); margin-bottom: 18px; }
    .af-dignity { font-size: clamp(24px, 2.2vw, 30px); padding: 9px 22px 10px; margin-bottom: 24px; }
    .af-hero-sub { max-width: 480px; font-size: 17px; line-height: 1.6; margin-bottom: 32px; }
    .af-hero-actions { flex-direction: row; align-items: center; gap: 12px; margin-bottom: 48px; }
    .af-hero .af-btn { height: 48px; padding: 0 28px; font-size: 15px; }
    .af-hero-strip { min-height: 88px; border-radius: 22px; max-width: 520px; }
    .af-hero-strip svg { width: 26px; height: 26px; }
    .af-hero-strip span { font-size: 12.5px; }
  }

  /* ── Manifeste ──────────────────────────────────────────────────────── */
  .af-manifesto {
    padding: clamp(80px, 11vh, 128px) 0;
    background: var(--surface-0);
  }
  .af-manifesto-text {
    font-family: var(--font-display);
    font-size: clamp(28px, 3.8vw, 46px);
    font-weight: 400;
    line-height: 1.22;
    letter-spacing: -0.015em;
    color: var(--text-strong);
    max-width: 900px;
    margin: 0 0 var(--space-6);
  }
  .af-manifesto-text strong { font-weight: 400; color: var(--brand-violet); }
  .af-manifesto-sub {
    max-width: 560px;
    font-size: var(--text-md);
    line-height: 1.7;
    color: var(--text-secondary);
    margin: 0;
  }

  /* ── Piliers ────────────────────────────────────────────────────────── */
  .af-pillars {
    padding: clamp(72px, 10vh, 112px) 0;
    background: var(--surface-1);
    border-top: 1px solid var(--border-subtle);
    border-bottom: 1px solid var(--border-subtle);
  }
  .af-pillars-head { margin-bottom: clamp(36px, 5vh, 56px); }
  .af-pillars-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1px;
    background: var(--border-default);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-lg);
    overflow: hidden;
  }
  .af-pillar {
    background: var(--surface-0);
    padding: clamp(28px, 4vw, 44px) clamp(22px, 3vw, 36px);
  }
  .af-pillar-index {
    display: block;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    font-weight: 700;
    letter-spacing: 0.1em;
    color: var(--text-tertiary);
    margin-bottom: var(--space-5);
  }
  .af-pillar-title {
    font-family: var(--font-display);
    font-size: clamp(24px, 2.4vw, 30px);
    font-weight: 400;
    line-height: 1.15;
    color: var(--text-strong);
    margin: 0 0 var(--space-3);
  }
  .af-pillar-body {
    font-size: var(--text-sm);
    line-height: 1.7;
    color: var(--text-secondary);
    margin: 0;
  }

  /* ── Chiffres ───────────────────────────────────────────────────────── */
  .af-figures {
    background: var(--text-strong);
    color: #fff;
    padding: clamp(72px, 9vh, 104px) 0;
  }
  .af-figures-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: clamp(24px, 5vw, 64px);
    margin-top: var(--space-6);
  }
  .af-figure { display: flex; flex-direction: column; gap: 8px; }
  .af-figure-value {
    font-family: var(--font-display);
    font-size: clamp(52px, 6.5vw, 84px);
    font-weight: 400;
    line-height: 0.95;
    letter-spacing: -0.03em;
    color: #fff;
  }
  .af-figure-suffix {
    font-family: var(--font-sans);
    font-size: 0.32em;
    font-weight: 600;
    letter-spacing: 0;
    margin-left: 6px;
    color: rgba(255,255,255,0.55);
  }
  .af-figure-label {
    font-size: var(--text-sm);
    color: rgba(255,255,255,0.5);
    line-height: 1.5;
  }

  /* ── Citation ───────────────────────────────────────────────────────── */
  .af-quote {
    padding: clamp(80px, 11vh, 128px) 0;
    background: var(--surface-0);
  }
  .af-quote-inner {
    display: grid;
    grid-template-columns: 0.72fr 1fr;
    gap: clamp(32px, 6vw, 80px);
    align-items: center;
  }
  .af-quote-portrait {
    aspect-ratio: 4 / 5;
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: var(--surface-2);
  }
  .af-quote-portrait img {
    width: 100%; height: 100%;
    object-fit: cover;
    object-position: center;
    filter: grayscale(0.2) contrast(1.02);
  }
  .af-quote-text { margin: 0; }
  .af-quote-text p {
    font-family: var(--font-display);
    font-size: clamp(24px, 3.2vw, 38px);
    font-weight: 400;
    font-style: italic;
    line-height: 1.28;
    letter-spacing: -0.015em;
    color: var(--text-strong);
    margin: 0 0 var(--space-6);
  }
  .af-quote-text footer { display: flex; flex-direction: column; gap: 3px; }
  .af-quote-text cite {
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    font-weight: 700;
    font-style: normal;
    color: var(--text-strong);
  }
  .af-quote-text footer span {
    font-size: var(--text-sm);
    color: var(--text-tertiary);
  }

  /* ── CTA ────────────────────────────────────────────────────────────── */
  .af-cta {
    background: var(--brand-violet-deep);
    color: #fff;
    padding: clamp(88px, 12vh, 140px) 0;
    text-align: left;
  }
  .af-cta-title {
    font-family: var(--font-display);
    font-size: clamp(36px, 5.2vw, 64px);
    font-weight: 400;
    line-height: 1.06;
    letter-spacing: -0.025em;
    color: #fff;
    margin: 0 0 var(--space-5);
  }
  .af-cta-title em { font-style: italic; color: #C9B6FF; }
  .af-cta-sub {
    max-width: 520px;
    font-size: var(--text-md);
    line-height: 1.7;
    color: rgba(255,255,255,0.7);
    margin: 0 0 var(--space-8);
  }

  /* ── Footer ─────────────────────────────────────────────────────────── */
  .af-footer {
    padding: var(--space-8) 0;
    background: var(--surface-1);
    border-top: 1px solid var(--border-subtle);
  }
  .af-footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    flex-wrap: wrap;
  }
  .af-footer-brand {
    font-family: var(--font-display);
    font-size: 18px;
    color: var(--text-strong);
  }
  .af-footer-copy {
    font-size: var(--text-xs);
    color: var(--text-tertiary);
  }
  .af-footer-links { display: flex; gap: var(--space-5); }
  .af-footer-links a {
    font-size: var(--text-xs);
    color: var(--text-secondary);
    text-decoration: none;
    transition: color var(--duration-fast) var(--ease-out);
  }
  .af-footer-links a:hover { color: var(--text-strong); }

  /* ── Reveal ────────────────────────────────────────────────────────── */
  .af-reveal {
    opacity: 0;
    transform: translateY(18px);
    transition:
      opacity 700ms var(--ease-out),
      transform 700ms var(--ease-out);
  }
  .af-reveal.is-visible,
  .is-visible .af-reveal {
    opacity: 1;
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    .af-reveal { opacity: 1; transform: none; transition: none; }
  }

  /* ── Responsive (sections hors hero) ────────────────────────────────── */
  @media (max-width: 900px) {
    .af-pillars-grid { grid-template-columns: 1fr; }
    .af-figures-grid { grid-template-columns: 1fr; gap: var(--space-8); }
    .af-quote-inner { grid-template-columns: 1fr; }
    .af-quote-portrait { aspect-ratio: 16 / 10; max-height: 360px; }
  }

  @media (max-width: 560px) {
    .af-footer-inner { flex-direction: column; align-items: flex-start; }
    .af-footer-links { gap: var(--space-4); }
  }
`