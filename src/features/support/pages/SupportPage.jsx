// ========== SUPPORT PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import TicketCard from '../components/TicketCard'
import TicketFilters from '../components/TicketFilters'

export default function SupportPage() {
  const { tickets, loading, error, loadTickets } = useSupport()
  const [filters, setFilters] = useState({})
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    loadTickets(filters)
  }, [loadTickets, filters])

  useEffect(() => {
    setTimeout(() => setMounted(true), 50)
  }, [])

  const openTickets = tickets.filter(t =>
    !['resolu', 'ferme'].includes(t.status?.nom)
  )
  const closedTickets = tickets.filter(t =>
    ['resolu', 'ferme'].includes(t.status?.nom)
  )

  return (
    <>
      <style>{CSS}</style>
      <div className={`sp-root ${mounted ? 'visible' : ''}`}>

        {/* Glows atmosphériques */}
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Header ── */}
        <div className="sp-header">
          <div className="sp-header-left">
            <div className="sp-eyebrow">
              <div className="sp-dot" />
              <span>Support & Assistance</span>
            </div>
            <h1 className="sp-title">
              Comment pouvons-nous<br />
              vous <em>aider ?</em>
            </h1>
            <p className="sp-subtitle">
              Consultez vos tickets en cours ou soumettez une nouvelle demande.
            </p>
          </div>

          <Link to="/support/nouveau" className="sp-new-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Nouveau ticket
          </Link>
        </div>

        {/* ── Filtres ── */}
        <div className="sp-filters-wrap">
          <TicketFilters filters={filters} onChange={setFilters} />
        </div>

        {/* ── Tickets ouverts ── */}
        <div className="sp-section">
          <div className="sp-section-head">
            <div className="sp-section-left">
              <span className="sp-section-num">01</span>
              <h2 className="sp-section-title">Tickets ouverts</h2>
            </div>
            <div className="sp-badge">{openTickets.length}</div>
          </div>

          {loading ? (
            <div className="sp-state">
              <div className="sp-spinner" />
              <span>Chargement…</span>
            </div>
          ) : error ? (
            <div className="sp-state sp-state--error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{error}</span>
            </div>
          ) : openTickets.length === 0 ? (
            <div className="sp-state">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
              <span>Aucun ticket ouvert</span>
            </div>
          ) : (
            <div className="sp-grid">
              {openTickets.map((ticket, i) => (
                <TicketCard key={ticket.id} ticket={ticket} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* ── Tickets résolus ── */}
        {closedTickets.length > 0 && (
          <div className="sp-section sp-section--closed">
            <div className="sp-section-head">
              <div className="sp-section-left">
                <span className="sp-section-num sp-section-num--closed">02</span>
                <h2 className="sp-section-title sp-section-title--closed">Tickets résolus</h2>
              </div>
              <div className="sp-badge sp-badge--closed">{closedTickets.length}</div>
            </div>
            <div className="sp-grid">
              {closedTickets.map((ticket, i) => (
                <TicketCard key={ticket.id} ticket={ticket} index={i} />
              ))}
            </div>
          </div>
        )}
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

  /* ── Root ── */
  .sp-root {
    font-family: 'Jost', sans-serif;
    min-height: 100vh;
    background: var(--bg);
    color: var(--text);
    max-width: 1200px;
    margin: 0 auto;
    padding: 48px 40px 80px;
    position: relative;
    opacity: 0;
    transform: translateY(12px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }

  .sp-root.visible {
    opacity: 1;
    transform: translateY(0);
  }

  /* Noise grain */
  .sp-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    background-size: 160px;
    pointer-events: none;
    z-index: 0;
    opacity: 0.5;
  }

  /* ── Glows ── */
  .glow-a {
    position: fixed; top: -200px; right: -100px;
    width: 500px; height: 500px;
    background: radial-gradient(ellipse, rgba(108,63,200,0.11) 0%, transparent 68%);
    pointer-events: none; z-index: 0;
  }
  .glow-b {
    position: fixed; bottom: -160px; left: -80px;
    width: 380px; height: 380px;
    background: radial-gradient(ellipse, rgba(43,111,232,0.08) 0%, transparent 68%);
    pointer-events: none; z-index: 0;
  }

  /* ── Header ── */
  .sp-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 40px;
    position: relative;
    z-index: 1;
    padding-bottom: 36px;
    border-bottom: 1px solid var(--border);
  }

  .sp-header-left {}

  .sp-eyebrow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
  }

  .sp-dot {
    width: 5px; height: 5px;
    background: var(--orange);
    border-radius: 50%;
    animation: blink 2.5s ease-in-out infinite;
    flex-shrink: 0;
  }

  @keyframes blink {
    0%,100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  .sp-eyebrow span {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--dimmed);
  }

  .sp-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(32px, 4vw, 50px);
    font-weight: 500;
    line-height: 1.05;
    color: var(--text);
    letter-spacing: -0.01em;
    margin-bottom: 12px;
  }

  .sp-title em {
    font-style: italic;
    background: linear-gradient(125deg, #9B6EF0 0%, #4A90E8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .sp-subtitle {
    font-size: 13.5px;
    font-weight: 300;
    color: var(--muted);
    line-height: 1.6;
  }

  /* ── CTA Button ── */
  .sp-new-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 20px;
    background: linear-gradient(130deg, var(--violet) 0%, var(--blue) 100%);
    border-radius: 9px;
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.03em;
    color: #fff;
    text-decoration: none;
    position: relative;
    overflow: hidden;
    flex-shrink: 0;
    transition: transform 0.2s, box-shadow 0.3s;
  }

  .sp-new-btn::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
    transform: translateX(-100%);
    transition: transform 0.55s ease;
  }

  .sp-new-btn:hover::after { transform: translateX(100%); }
  .sp-new-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 28px rgba(108,63,200,0.35);
  }
  .sp-new-btn:active { transform: translateY(0); }

  /* ── Filters wrap ── */
  .sp-filters-wrap {
    position: relative;
    z-index: 1;
    margin-bottom: 40px;
  }

  /* ── Section ── */
  .sp-section {
    position: relative;
    z-index: 1;
    margin-bottom: 48px;
  }

  .sp-section--closed {
    opacity: 0.7;
  }

  .sp-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .sp-section-left {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .sp-section-num {
    font-family: 'Cormorant Garamond', serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.18em;
    color: var(--violet);
    opacity: 0.7;
  }

  .sp-section-num--closed {
    color: var(--dimmed);
  }

  .sp-section-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 22px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: -0.01em;
  }

  .sp-section-title--closed {
    color: var(--muted);
  }

  .sp-badge {
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    background: rgba(108,63,200,0.13);
    border: 1px solid rgba(108,63,200,0.22);
    color: #A78BFA;
    padding: 3px 10px;
    border-radius: 100px;
  }

  .sp-badge--closed {
    background: rgba(255,255,255,0.04);
    border-color: var(--border);
    color: var(--dimmed);
  }

  /* ── Grid ── */
  .sp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 14px;
  }

  /* ── States ── */
  .sp-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 56px 32px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    color: var(--dimmed);
    font-size: 13px;
    font-weight: 300;
    letter-spacing: 0.02em;
  }

  .sp-state--error {
    border-color: rgba(239,68,68,0.18);
    background: rgba(239,68,68,0.04);
    color: rgba(239,68,68,0.7);
    flex-direction: row;
    padding: 20px 24px;
  }

  .sp-spinner {
    width: 28px; height: 28px;
    border: 1.5px solid rgba(108,63,200,0.2);
    border-top-color: var(--violet);
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Mobile ── */
  @media (max-width: 768px) {
    .sp-root {
      padding: 28px 20px 60px;
    }

    .sp-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 20px;
      padding-bottom: 28px;
      margin-bottom: 28px;
    }

    .sp-title {
      font-size: clamp(28px, 7vw, 36px);
    }

    .sp-new-btn {
      width: 100%;
      justify-content: center;
    }

    .sp-grid {
      grid-template-columns: 1fr;
    }

    .sp-section {
      margin-bottom: 36px;
    }
  }
`