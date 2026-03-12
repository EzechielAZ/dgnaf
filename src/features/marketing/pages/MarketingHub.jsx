import React from 'react'
import { useMarketing } from '../hooks/useMarketing'
import ContentLibrary from '../components/ContentLibrary'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconMegaphone = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M3 11l19-9-9 19-2-8-8-2z"/>
  </svg>
)

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @property --gc-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }

  @keyframes gc-spin   { to { --gc-angle: 360deg; } }
  @keyframes fade-up   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse-dot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }

  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  /* ── Root ─────────────────────────────────────────────────── */
  .mh-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
    overflow-x: hidden;
  }

  .mh-main { max-width:1280px; margin:0 auto; padding:34px 28px; min-width:0; }

  /* ── Header ───────────────────────────────────────────────── */
  .mh-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 28px;
    animation: fade-up 0.35s ease both;
  }
  .mh-greeting {
    font-size: 11.5px;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 7px;
    letter-spacing: 0.02em;
  }
  .mh-greeting strong { color: rgba(255,255,255,0.52); font-weight: 500; }
  .mh-live {
    display: inline-block;
    width: 6px; height: 6px;
    background: #A78BFA;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(167,139,250,0.8);
    animation: pulse-dot 2s ease infinite;
  }
  .mh-title {
    font-size: 25px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
  }
  .mh-meta { text-align: right; }
  .mh-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9.5px;
    font-weight: 600;
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 4px;
    padding: 3px 9px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.07em;
  }
  .mh-badge-dot {
    width: 5px; height: 5px;
    background: #6C3FC8;
    border-radius: 50%;
    animation: pulse-dot 2s ease infinite;
  }
  .mh-date {
    display: block;
    font-size: 10.5px;
    color: rgba(255,255,255,0.15);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-bottom: 6px;
  }

  /* ── Content wrapper ──────────────────────────────────────── */
  .mh-content {
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
  }

  /* ── Error state ──────────────────────────────────────────── */
  .mh-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 320px;
    gap: 14px;
    text-align: center;
  }
  .mh-error-code {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: rgba(239,68,68,0.45);
    letter-spacing: 0.04em;
  }
  .mh-error-btn {
    padding: 6px 16px;
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.25);
    border-radius: 6px;
    color: #A78BFA;
    cursor: pointer;
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.05em;
    transition: background 0.2s, border-color 0.2s;
  }
  .mh-error-btn:hover {
    background: rgba(108,63,200,0.2);
    border-color: rgba(108,63,200,0.4);
  }

  /* ── Separator ────────────────────────────────────────────── */
  .mh-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 20px;
  }

  @media (max-width: 640px) {
    .mh-main { padding: 18px 14px; }
    .mh-title { font-size: 20px; }
    .mh-top { flex-direction: column; gap: 10px; }
    .mh-meta { text-align: left; }
  }
`

// ─── MARKETING HUB ────────────────────────────────────────────────────────────
export default function MarketingHub() {
  const {
    socialNetworks,
    products,
    contents,
    selectedNetwork,
    selectedProduct,
    loading,
    error,
    filterByNetwork,
    filterByProduct,
    resetFilters,
  } = useMarketing()

  if (error) return (
    <div className="mh-root">
      <style>{CSS}</style>
      <div className="mh-main">
        <div className="mh-error">
          <p className="mh-error-code">{error}</p>
          <button className="mh-error-btn" onClick={resetFilters}>RETRY</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="mh-root">
      <style>{CSS}</style>
      <main className="mh-main">

        {/* Header */}
        <div className="mh-top">
          <div>
            <p className="mh-greeting">
              <span className="mh-live" />
              Espace&nbsp;<strong>Marketing</strong>
            </p>
            <h1 className="mh-title">Supports Marketing</h1>
          </div>
          <div className="mh-meta">
            <span className="mh-date">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
            <div className="mh-badge">
              <span className="mh-badge-dot" />
              <IconMegaphone />
              Hub actif
            </div>
          </div>
        </div>

        <div className="mh-sep" />

        {/* Library */}
        <div className="mh-content">
          <ContentLibrary
            socialNetworks={socialNetworks}
            products={products}
            contents={contents}
            selectedNetwork={selectedNetwork}
            selectedProduct={selectedProduct}
            onSelectNetwork={filterByNetwork}
            onSelectProduct={filterByProduct}
            onReset={resetFilters}
            loading={loading}
          />
        </div>

      </main>
    </div>
  )
}