import { useState, useEffect } from 'react'

const LOAD_MS = 650

const Check = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 13l4 4L19 7" />
  </svg>
)

export default function AuthLayout({ children, wide, title, lead, items, numbered, metrics }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => setReady(true), reduce ? 0 : LOAD_MS)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <style>{CSS}</style>
      <div className="lg">
        <main className="lg-main" aria-busy={!ready}>
          <header className="lg-top">
            <div className="lg-brand">
              <span className="lg-mark" aria-hidden="true"><span /></span>
              <span>Espace membre</span>
            </div>
          </header>
          <div className="lg-center">
            <div className={`lg-box${wide ? ' lg-box--wide' : ''}`}>
              {/* Contenu monté mais masqué : aucun saut de mise en page */}
              <div className={`lg-content${ready ? '' : ' is-loading'}`}>{children}</div>
              {!ready && (
                <div className="lg-skel" aria-hidden="true"><i /><i /><i /><i /><i /></div>
              )}
            </div>
          </div>
        </main>

        <aside className="lg-side">
          <div className="lg-side-body">
            <h2 className="lg-headline">{title}<span className="lg-dot">.</span></h2>
            {lead && <p className="lg-lead">{lead}</p>}
            <ul className="lg-features">
              {items.map((item, i) => (
                <li key={item.title}>
                  <span className="lg-tick">{numbered ? i + 1 : <Check />}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {metrics && (
            <dl className="lg-metrics">
              {metrics.map(m => (
                <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>
              ))}
            </dl>
          )}
        </aside>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap');

  @keyframes lg-spin { to { transform: rotate(360deg); } }
  @keyframes lg-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

  .lg {
    --paper:  #FBF9F6;
    --sand:   #F3EEE7;
    --card:   #FFFFFF;
    --ink:    #1C1917;
    --ink-2:  #57534E;
    --ink-3:  #78716C;
    --line:   #E7E0D8;
    --line-2: #D6CDC2;
    --violet: #6C3FC8;
    --violet-2: #58309F;
    --ring:   rgba(108, 63, 200, 0.16);
    --orange: #F97316;
    --danger: #B42318;
    --ok:     #067647;
    color-scheme: light;

    min-height: 100vh;
    min-height: 100svh;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    background: var(--paper);
    color: var(--ink);
    font-family: 'Bricolage Grotesque', system-ui, sans-serif;
    font-optical-sizing: auto;
    -webkit-font-smoothing: antialiased;
  }
  .lg *, .lg *::before, .lg *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Colonne formulaire ── */
  .lg-main { display: flex; flex-direction: column; min-width: 0; }
  .lg-top { padding: 24px; }
  .lg-brand { display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
  .lg-mark {
    display: grid;
    place-items: center;
    width: 28px; height: 28px;
    background: var(--ink);
    border-radius: 8px;
  }
  .lg-mark span { width: 8px; height: 8px; border-radius: 50%; background: var(--orange); }

  .lg-center { flex: 1; display: flex; align-items: center; justify-content: center; padding: 16px 24px 56px; }
  .lg-box { width: 100%; max-width: 384px; animation: lg-in 0.45s ease both; }

  .lg-title { font-size: 36px; font-weight: 650; letter-spacing: -0.035em; line-height: 1.1; }
  .lg-sub { margin-top: 10px !important; margin-bottom: 32px !important; font-size: 15px; line-height: 1.55; color: var(--ink-2); }

  /* ── Champs ── */
  .lg-field { margin-bottom: 18px !important; }
  .lg-label-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
  .lg-label { display: block; margin-bottom: 8px !important; font-size: 14px; font-weight: 550; }

  .lg-input {
    width: 100%;
    height: 48px;
    padding: 0 14px !important;
    background: var(--card);
    border: 1px solid var(--line-2);
    border-radius: 10px;
    font-family: inherit;
    font-size: 16px; /* ≥16px : pas de zoom auto sur iOS */
    color: var(--ink);
    outline: none;
    box-shadow: 0 1px 2px rgba(28, 25, 23, 0.04);
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .lg-input::placeholder { color: #A8A29E; }
  .lg-input:hover:not(:disabled):not(:focus) { border-color: #BFB4A7; }
  .lg-input:focus { border-color: var(--violet); box-shadow: 0 0 0 4px var(--ring); }
  .lg-input[aria-invalid="true"] { border-color: #E9A8A1; }
  .lg-input:disabled { background: var(--sand); cursor: not-allowed; }

  .lg-password { position: relative; }
  .lg-password .lg-input { padding-right: 52px !important; }
  .lg-eye {
    position: absolute;
    top: 2px; right: 2px;
    width: 44px; height: 44px;
    display: grid;
    place-items: center;
    background: none;
    border: 0;
    border-radius: 8px;
    color: var(--ink-3);
    cursor: pointer;
    transition: color 0.15s;
  }
  .lg-eye:hover { color: var(--ink); }
  .lg-eye:focus-visible { outline: 2px solid var(--violet); outline-offset: -2px; }

  /* ── Liens ── */
  .lg-link { color: var(--violet); font-weight: 600; text-decoration: none; border-radius: 4px; }
  .lg-link:hover { color: var(--violet-2); text-decoration: underline; text-underline-offset: 3px; }
  .lg-link:focus-visible { outline: 2px solid var(--violet); outline-offset: 3px; }
  .lg-link--quiet { font-size: 13px; font-weight: 500; }

  /* ── Alertes ── */
  .lg-alert {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px !important;
    margin-bottom: 18px !important;
    border: 1px solid;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
  }
  .lg-alert svg { flex-shrink: 0; margin-top: 1px !important; }
  .lg-alert--ok { color: var(--ok); background: #ECFDF3; border-color: #ABEFC6; }
  .lg-alert--err { color: var(--danger); background: #FEF3F2; border-color: #FAD1CC; }

  /* ── Bouton ── */
  .lg-submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    height: 50px;
    margin-top: 6px !important;
    background: var(--violet);
    border: 0;
    border-radius: 10px;
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 1px 2px rgba(60, 30, 120, 0.28);
    transition: background 0.15s, transform 0.1s;
  }
  .lg-submit:hover:not(:disabled) { background: var(--violet-2); }
  .lg-submit:active:not(:disabled) { transform: scale(0.99); }
  .lg-submit:disabled { opacity: 0.75; cursor: progress; }
  .lg-submit:focus-visible { outline: 2px solid var(--violet); outline-offset: 3px; }
  .lg-spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: lg-spin 0.65s linear infinite;
  }

  .lg-switch {
    margin-top: 28px !important;
    padding-top: 24px !important;
    border-top: 1px solid var(--line);
    font-size: 14px;
    text-align: center;
    color: var(--ink-2);
  }

  /* ── Panneau de marque ── */
  .lg-side { display: none; }

  @media (min-width: 960px) {
    .lg { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); }
    .lg-top { padding: 32px 40px; }

    .lg-side {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 48px;
      margin: 12px !important;
      padding: clamp(40px, 5vw, 72px) !important;
      background: var(--sand);
      border: 1px solid var(--line);
      border-radius: 20px;
    }
    .lg-side-body { margin: auto 0 !important; max-width: 520px; }
    .lg-headline {
      font-size: clamp(40px, 4.2vw, 60px);
      font-weight: 650;
      letter-spacing: -0.045em;
      line-height: 1.04;
      text-wrap: balance;
    }
    .lg-dot { color: var(--orange); }
    .lg-lead { margin-top: 20px !important; max-width: 420px; font-size: 17px; line-height: 1.6; color: var(--ink-2); }

    .lg-features { margin-top: 40px !important; list-style: none; border-top: 1px solid var(--line-2); }
    .lg-features li { display: flex; gap: 14px; padding: 18px 0 !important; border-bottom: 1px solid var(--line-2); }
    .lg-tick {
      flex-shrink: 0;
      display: grid;
      place-items: center;
      width: 26px; height: 26px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 8px;
      color: var(--violet);
    }
    .lg-features strong { display: block; font-size: 15px; font-weight: 600; }
    .lg-features li div > span { display: block; margin-top: 2px !important; font-size: 14px; color: var(--ink-3); }

    .lg-metrics { display: flex; flex-wrap: wrap; gap: 48px; }
    .lg-metrics > div { display: flex; flex-direction: column-reverse; gap: 4px; }
    .lg-metrics dd { font-size: 30px; font-weight: 650; letter-spacing: -0.03em; line-height: 1; font-variant-numeric: tabular-nums; }
    .lg-metrics dt { font-size: 13px; color: var(--ink-3); }
  }

  @media (prefers-reduced-motion: reduce) {
    .lg-box { animation: none; }
    .lg-spinner { animation-duration: 2s; }
    .lg-input, .lg-submit, .lg-eye { transition: none; }
  }
  /* ── Spécifique à l'inscription ── */
  .lg-box--wide { max-width: 440px; }
  .lg-row { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: 12px; }
  @media (min-width: 520px) { .lg-row { grid-template-columns: 1fr 1fr; } }

  .lg-referral {
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 14px !important;
    margin-bottom: 24px !important;
    background: #FFF6ED;
    border: 1px solid #FBD9B5;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.5;
  }
  .lg-referral-icon {
    flex-shrink: 0;
    display: grid;
    place-items: center;
    width: 36px; height: 36px;
    background: var(--card);
    border-radius: 10px;
    color: #C2500A;
  }

  .lg-strength { display: flex; align-items: center; gap: 12px; margin-top: 8px !important; font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
  .lg-bars { flex: 1; display: flex; gap: 4px; }
  .lg-bars span { flex: 1; height: 3px; border-radius: 99px; background: var(--line); transition: background 0.25s; }
  .lg-match { display: flex; align-items: center; gap: 6px; margin-top: 8px !important; font-size: 12.5px; font-weight: 500; color: var(--ok); }
  .lg-legal { margin-top: 14px !important; font-size: 12.5px; line-height: 1.55; text-align: center; color: var(--ink-3); }

  /* Le panneau reste visible pendant le défilement du formulaire */
  @media (min-width: 960px) {
    .lg-side { position: sticky; top: 12px; align-self: start; height: calc(100vh - 24px); height: calc(100svh - 24px); overflow-y: auto; }
  }
  /* ── Spécifique au mot de passe oublié ── */
  .lg-state { text-align: center; }
  .lg-state-icon { display: inline-grid; place-items: center; width: 56px; height: 56px; margin-bottom: 24px !important; border-radius: 16px; background: var(--sand); color: var(--violet); }
  .lg-email { color: var(--ink); font-weight: 600; overflow-wrap: anywhere; }
  a.lg-submit { text-decoration: none; }
  .lg-link--btn { background: none; border: 0; font: inherit; font-weight: 600; cursor: pointer; }
  .lg-tick { font-size: 13px; font-weight: 700; }
  /* ── Spécifique à la réinitialisation ── */
  .lg-strength { display: flex; align-items: center; gap: 12px; margin-top: 8px !important; font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
  .lg-bars { flex: 1; display: flex; gap: 4px; }
  .lg-bars span { flex: 1; height: 3px; border-radius: 99px; background: var(--line); transition: background 0.25s; }
  .lg-match { display: flex; align-items: center; gap: 6px; margin-top: 8px !important; font-size: 12.5px; font-weight: 500; color: var(--ok); }
  .lg-match.is-pending { color: var(--danger); }

  .lg-state { text-align: center; }
  .lg-state-icon { display: inline-grid; place-items: center; width: 56px; height: 56px; margin-bottom: 24px !important; border-radius: 16px; }
  .lg-state-icon--ok { background: #ECFDF3; color: var(--ok); }
  .lg-state-icon--err { background: #FEF3F2; color: var(--danger); }
  a.lg-submit { text-decoration: none; }
  .lg-progress { height: 4px; margin-bottom: 20px !important; overflow: hidden; border-radius: 99px; background: var(--line); }
  .lg-progress span { display: block; height: 100%; background: var(--violet); transform-origin: left; animation: lg-progress 3s linear forwards; }
  @keyframes lg-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  .lg-loader { display: inline-block; width: 28px; height: 28px; margin-bottom: 16px !important; border: 2.5px solid var(--line); border-top-color: var(--violet); border-radius: 50%; animation: lg-spin 0.7s linear infinite; }
  .lg-submit:disabled:not([aria-busy="true"]) { cursor: not-allowed; }

  /* ══ Raffinements : uniquement transform et opacity pour rester fluide ══ */
  @keyframes lg-rise  { from { opacity: 0; transform: translateY(10px); } }
  @keyframes lg-sweep { to { transform: translateX(100%); } }
  @keyframes lg-fade  { from { opacity: 0; } }
  @keyframes lg-pop   { from { opacity: 0; transform: translateY(-4px) scale(0.98); } }

  .lg-box { display: grid; animation: none; }
  .lg-box > * { grid-area: 1 / 1; min-width: 0; }
  .lg-content.is-loading { visibility: hidden; }

  /* Squelette scintillant */
  .lg-skel { display: flex; flex-direction: column; align-self: start; }
  .lg-skel i { position: relative; overflow: hidden; display: block; height: 48px; margin-bottom: 20px !important; border-radius: 10px; background: #EFEAE3; }
  .lg-skel i:nth-child(1) { width: 62%; height: 38px; margin-bottom: 12px !important; }
  .lg-skel i:nth-child(2) { width: 88%; height: 18px; margin-bottom: 36px !important; }
  .lg-skel i::after {
    content: ''; position: absolute; inset: 0; transform: translateX(-100%);
    background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,0.85) 50%, transparent 80%);
    animation: lg-sweep 0.9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }

  /* Apparition en cascade (backwards : ne bloque pas les effets au clic) */
  .lg-content:not(.is-loading) > *:not(form),
  .lg-content:not(.is-loading) form > * { animation: lg-rise 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
  .lg-content > :nth-child(2) { animation-delay: 0.05s !important; }
  .lg-content > :nth-child(n+3) { animation-delay: 0.1s !important; }
  .lg-content form > :nth-child(2) { animation-delay: 0.15s !important; }
  .lg-content form > :nth-child(3) { animation-delay: 0.2s !important; }
  .lg-content form > :nth-child(n+4) { animation-delay: 0.25s !important; }
  .lg-alert, .lg-match { animation: lg-pop 0.25s ease-out backwards !important; }

  /* Reflet sur le bouton principal */
  .lg-submit { position: relative; overflow: hidden; }
  .lg-submit::after {
    content: ''; position: absolute; inset: 0; transform: translateX(-100%); pointer-events: none;
    background: linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.22) 50%, transparent 70%);
  }
  .lg-submit:hover:not(:disabled)::after { transform: translateX(100%); transition: transform 0.7s ease; }

  .lg-label { transition: color 0.2s; }
  .lg-field:focus-within .lg-label { color: var(--violet); }
  .lg-eye { transition: color 0.15s, transform 0.15s; }
  .lg-eye:active { transform: scale(0.9); }
  .lg-mark span { animation: lg-pop 0.6s 0.2s backwards; }

  .lg-features li { transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
  .lg-tick { transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
  @media (hover: hover) {
    .lg-features li:hover { transform: translateX(4px); }
    .lg-features li:hover .lg-tick { transform: scale(1.08); }
  }
  .lg-side-body, .lg-metrics { animation: lg-fade 0.8s 0.15s ease backwards; }

  @media (prefers-reduced-motion: reduce) {
    .lg *, .lg *::before, .lg *::after { animation: none !important; transition: none !important; }
    .lg-spinner, .lg-loader { animation: lg-spin 1.6s linear infinite !important; }
  }
`