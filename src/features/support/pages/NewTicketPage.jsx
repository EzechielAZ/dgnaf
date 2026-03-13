// ========== NEW TICKET PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useSupport } from '../hooks/useSupport'
import TicketForm from '../components/TicketForm'

export default function NewTicketPage() {
  const { categories, priorities, loading, createTicket } = useSupport()

  return (
    <>
      <style>{CSS}</style>
      <div className="ntp-root">
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Header ── */}
        <div className="ntp-header">
          <div className="ntp-eyebrow">
            <div className="ntp-dot" />
            <span>Support & Assistance</span>
          </div>
          <h1 className="ntp-title">
            Nouvelle<br /><em>demande.</em>
          </h1>
          <p className="ntp-subtitle">
            Décrivez votre problème avec précision — nous vous répondons dans les plus brefs délais.
          </p>
        </div>

        {/* ── Form ── */}
        <TicketForm
          categories={categories}
          priorities={priorities}
          onSubmit={createTicket}
          loading={loading}
        />
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --violet: #6C3FC8;
    --blue: #2B6FE8;
    --orange: #F97316;
    --bg: #080612;
    --surface: rgba(255,255,255,0.028);
    --border: rgba(255,255,255,0.07);
    --text: #F0EDF8;
    --muted: rgba(240,237,248,0.35);
    --dimmed: rgba(240,237,248,0.18);
  }

  .ntp-root {
    font-family: 'Jost', sans-serif;
    min-height: 100vh;
    background: var(--bg);
    color: var(--text);
    max-width: 760px;
    margin: 0 auto;
    padding: 48px 40px 80px;
    position: relative;
  }

  /* Grain */
  .ntp-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    background-size: 160px;
    pointer-events: none;
    z-index: 0;
    opacity: 0.5;
  }

  .glow-a {
    position: fixed; top: -180px; right: -100px;
    width: 480px; height: 480px;
    background: radial-gradient(ellipse, rgba(108,63,200,0.11) 0%, transparent 68%);
    pointer-events: none; z-index: 0;
  }
  .glow-b {
    position: fixed; bottom: -140px; left: -80px;
    width: 360px; height: 360px;
    background: radial-gradient(ellipse, rgba(43,111,232,0.07) 0%, transparent 68%);
    pointer-events: none; z-index: 0;
  }

  /* ── Header ── */
  .ntp-header {
    position: relative;
    z-index: 1;
    margin-bottom: 36px;
    padding-bottom: 36px;
    border-bottom: 1px solid var(--border);
  }

  .ntp-eyebrow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
  }

  .ntp-dot {
    width: 5px; height: 5px;
    background: var(--orange);
    border-radius: 50%;
    animation: blink 2.5s ease-in-out infinite;
  }

  @keyframes blink {
    0%,100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  .ntp-eyebrow span {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--dimmed);
  }

  .ntp-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(36px, 5vw, 52px);
    font-weight: 500;
    line-height: 1.0;
    color: var(--text);
    letter-spacing: -0.01em;
    margin-bottom: 14px;
  }

  .ntp-title em {
    font-style: italic;
    background: linear-gradient(125deg, #9B6EF0 0%, #4A90E8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .ntp-subtitle {
    font-size: 13.5px;
    font-weight: 300;
    color: var(--muted);
    line-height: 1.65;
    max-width: 480px;
  }

  @media (max-width: 768px) {
    .ntp-root { padding: 28px 20px 60px; }
    .ntp-header { margin-bottom: 28px; padding-bottom: 28px; }
    .ntp-title { font-size: clamp(30px, 8vw, 40px); }
  }
`