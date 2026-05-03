// ========== TICKET FILTERS — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState, useEffect, useRef } from 'react'
import { supportService } from '../services/supportService'
import { supabase } from '../../../shared/lib/supabase'

// ── Custom Select (identique à TicketForm) ─────────────────
function CustomSelect({ value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const selected = options.find(o => String(o.value) === String(value))

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className={`fcs-root ${open ? 'fcs-open' : ''}`}>
      <button
        type="button"
        className="fcs-trigger"
        onClick={() => setOpen(v => !v)}
      >
        <span className={`fcs-value ${!selected ? 'fcs-placeholder' : ''}`}>
          {selected
            ? <>{selected.prefix && <span className="fcs-prefix">{selected.prefix}</span>}{selected.label}</>
            : (placeholder || '— Tous —')
          }
        </span>
        <span className={`fcs-arrow ${open ? 'fcs-up' : ''}`}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="fcs-dropdown">
          <div className="fcs-list">
            {options.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={`fcs-option ${String(opt.value) === String(value) ? 'fcs-active' : ''}`}
                onClick={() => { onChange(opt.value); setOpen(false) }}
              >
                {opt.prefix && <span className="fcs-opt-prefix">{opt.prefix}</span>}
                <span>{opt.label}</span>
                {String(opt.value) === String(value) && (
                  <span className="fcs-check">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Ticket Filters ─────────────────────────────────────────
export default function TicketFilters({ filters = {}, onChange, showAgentFilter = false }) {
  const [categories, setCategories] = useState([])
  const [statuses, setStatuses] = useState([])
  const [priorities, setPriorities] = useState([])
  const [agents, setAgents] = useState([])
  const [localFilters, setLocalFilters] = useState(filters)
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [cats, stats, prios] = await Promise.all([
        supportService.getCategories(),
        supportService.getStatuses(),
        supportService.getPriorities()
      ])
      if (!cats.error) setCategories(cats.data || [])
      if (!stats.error) setStatuses(stats.data || [])
      if (!prios.error) setPriorities(prios.data || [])
    }
    load()
  }, [])

  useEffect(() => {
    if (!showAgentFilter) return
    const loadAgents = async () => {
      const { data } = await supabase
        .from('users')
        .select('id, nom_complet')
        .eq('role', 'admin')
      setAgents(data || [])
    }
    loadAgents()
  }, [showAgentFilter])

  const handle = (key, value) => {
    const next = { ...localFilters, [key]: value || undefined }
    // Nettoyer les clés vides
    Object.keys(next).forEach(k => !next[k] && delete next[k])
    setLocalFilters(next)
    onChange(next)
  }

  const clear = () => {
    setLocalFilters({})
    onChange({})
  }

  const activeCount = Object.keys(localFilters).filter(k => localFilters[k]).length

  // Options pour les selects
  const statusOptions = [{ value: '', label: 'Tous les statuts' }, ...statuses.map(s => ({ value: s.id, label: s.nom }))]
  const categoryOptions = [{ value: '', label: 'Toutes les catégories' }, ...categories.map(c => ({ value: c.id, label: c.nom, prefix: c.icon }))]
  const priorityOptions = [{ value: '', label: 'Toutes les priorités' }, ...priorities.map(p => ({ value: p.id, label: p.nom }))]
  const agentOptions = [{ value: '', label: 'Tous les agents' }, ...agents.map(a => ({ value: a.id, label: a.nom_complet }))]

  return (
    <>
      <style>{CSS}</style>
      <div className="tf-root">

        {/* ── Toggle ── */}
        <button
          type="button"
          className={`tf-toggle ${isOpen ? 'tf-toggle-open' : ''} ${activeCount > 0 ? 'tf-toggle-active' : ''}`}
          onClick={() => setIsOpen(v => !v)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 6h18M3 12h18M3 18h18" />
            <circle cx="8" cy="6" r="2" />
            <circle cx="16" cy="12" r="2" />
            <circle cx="12" cy="18" r="2" />
          </svg>
          Filtres
          {activeCount > 0 && (
            <span className="tf-count">{activeCount}</span>
          )}
          <span className={`tf-chevron ${isOpen ? 'tf-chevron-up' : ''}`}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>

        {/* ── Panel ── */}
        {isOpen && (
          <div className="tf-panel">

            {/* Panel header */}
            <div className="tf-panel-head">
              <div className="tf-panel-title-row">
                <span className="tf-panel-num">—</span>
                <span className="tf-panel-title">Filtrer les tickets</span>
              </div>
              {activeCount > 0 && (
                <button type="button" className="tf-clear" onClick={clear}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  Effacer tout
                </button>
              )}
            </div>

            {/* Selects grid */}
            <div className="tf-grid">
              <div className="tf-group">
                <label className="tf-lbl">Statut</label>
                <CustomSelect
                  value={localFilters.status_id || ''}
                  onChange={v => handle('status_id', v)}
                  options={statusOptions}
                  placeholder="Tous les statuts"
                />
              </div>

              <div className="tf-group">
                <label className="tf-lbl">Catégorie</label>
                <CustomSelect
                  value={localFilters.category_id || ''}
                  onChange={v => handle('category_id', v)}
                  options={categoryOptions}
                  placeholder="Toutes les catégories"
                />
              </div>

              <div className="tf-group">
                <label className="tf-lbl">Priorité</label>
                <CustomSelect
                  value={localFilters.priority_id || ''}
                  onChange={v => handle('priority_id', v)}
                  options={priorityOptions}
                  placeholder="Toutes les priorités"
                />
              </div>

              {showAgentFilter && (
                <div className="tf-group">
                  <label className="tf-lbl">Agent assigné</label>
                  <CustomSelect
                    value={localFilters.assigned_to_id || ''}
                    onChange={v => handle('assigned_to_id', v)}
                    options={agentOptions}
                    placeholder="Tous les agents"
                  />
                </div>
              )}

              {/* Recherche — pleine largeur */}
              <div className="tf-group tf-group-full">
                <label className="tf-lbl">Recherche</label>
                <div className="tf-search-wrap">
                  <svg className="tf-search-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <input
                    type="text"
                    className="tf-input"
                    placeholder="Rechercher par sujet ou description…"
                    value={localFilters.search || ''}
                    onChange={e => handle('search', e.target.value)}
                  />
                  {localFilters.search && (
                    <button type="button" className="tf-search-clear" onClick={() => handle('search', '')}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Période */}
            <div className="tf-footer">
              <div className="tf-group">
                <label className="tf-lbl">Période</label>
                <div className="tf-date-row">
                  <input
                    type="date"
                    className="tf-input tf-date"
                    value={localFilters.date_from || ''}
                    onChange={e => handle('date_from', e.target.value)}
                  />
                  <span className="tf-date-sep">→</span>
                  <input
                    type="date"
                    className="tf-input tf-date"
                    value={localFilters.date_to || ''}
                    onChange={e => handle('date_to', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  :root {
    --violet: #6C3FC8;
    --border: rgba(255,255,255,0.07);
    --border-focus: rgba(108,63,200,0.52);
    --text: #F0EDF8;
    --muted: rgba(240,237,248,0.35);
    --dimmed: rgba(240,237,248,0.18);
  }

  /* ── Toggle ── */
  .tf-root { position: relative; }

  .tf-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 16px;
    background: rgba(255,255,255,0.028);
    border: 1px solid var(--border);
    border-radius: 9px;
    font-family: 'Jost', sans-serif;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--muted);
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, color 0.2s;
    letter-spacing: 0.02em;
  }

  .tf-toggle:hover {
    background: rgba(255,255,255,0.04);
    border-color: rgba(108,63,200,0.28);
    color: var(--text);
  }

  .tf-toggle-open {
    background: rgba(108,63,200,0.08);
    border-color: rgba(108,63,200,0.35);
    color: var(--text);
  }

  .tf-toggle-active {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.35);
    color: #C4B5FD;
  }

  .tf-count {
    min-width: 18px; height: 18px;
    background: var(--violet);
    border-radius: 100px;
    font-size: 10px;
    font-weight: 700;
    color: #fff;
    display: grid;
    place-items: center;
    padding: 0 5px;
  }

  .tf-chevron {
    display: flex;
    align-items: center;
    color: var(--dimmed);
    transition: transform 0.22s ease;
    margin-left: 2px;
  }

  .tf-chevron-up { transform: rotate(180deg); }

  /* ── Panel ── */
  .tf-panel {
    margin-top: 10px;
    background: #0C0A1C;
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 12px;
    overflow: hidden;
    animation: panelIn 0.22s ease;
    box-shadow: 0 16px 48px rgba(0,0,0,0.4);
  }

  @keyframes panelIn {
    from { opacity: 0; transform: translateY(-8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Panel head */
  .tf-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
  }

  .tf-panel-title-row {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }

  .tf-panel-num {
    font-family: 'Cormorant Garamond', serif;
    font-size: 14px;
    color: var(--violet);
    opacity: 0.6;
  }

  .tf-panel-title {
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
    letter-spacing: 0.03em;
  }

  .tf-clear {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    background: rgba(239,68,68,0.08);
    border: 1px solid rgba(239,68,68,0.16);
    border-radius: 6px;
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    font-weight: 500;
    color: rgba(239,68,68,0.75);
    cursor: pointer;
    transition: background 0.18s, color 0.18s;
  }

  .tf-clear:hover {
    background: rgba(239,68,68,0.14);
    color: rgba(239,68,68,0.95);
  }

  /* Grid */
  .tf-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 14px;
    padding: 20px;
  }

  .tf-group {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .tf-group-full {
    grid-column: 1 / -1;
  }

  .tf-lbl {
    font-family: 'Jost', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--dimmed);
  }

  /* ── Custom Select (filtre) ── */
  .fcs-root { position: relative; user-select: none; }

  .fcs-trigger {
    width: 100%;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 0 10px 0 12px;
    background: rgba(255,255,255,0.032);
    border: 1px solid var(--border);
    border-radius: 7px;
    cursor: pointer;
    font-family: 'Jost', sans-serif;
    text-align: left;
    transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
  }

  .fcs-trigger:focus { outline: none; }

  .fcs-open .fcs-trigger {
    background: rgba(108,63,200,0.07);
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(108,63,200,0.08);
  }

  .fcs-value {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 400;
    color: var(--text);
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .fcs-placeholder { color: var(--dimmed); font-weight: 300; }

  .fcs-prefix { font-size: 14px; line-height: 1; flex-shrink: 0; }

  .fcs-arrow {
    color: var(--dimmed);
    display: flex;
    align-items: center;
    flex-shrink: 0;
    transition: transform 0.2s ease;
  }

  .fcs-up { transform: rotate(180deg); }

  .fcs-dropdown {
    position: absolute;
    top: calc(100% + 5px);
    left: 0; right: 0;
    background: #0F0C20;
    border: 1px solid rgba(108,63,200,0.28);
    border-radius: 9px;
    box-shadow: 0 14px 40px rgba(0,0,0,0.5);
    z-index: 200;
    overflow: hidden;
    animation: fcsIn 0.16s ease;
  }

  @keyframes fcsIn {
    from { opacity: 0; transform: translateY(-5px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .fcs-list {
    padding: 4px;
    max-height: 200px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(108,63,200,0.2) transparent;
  }

  .fcs-list::-webkit-scrollbar { width: 3px; }
  .fcs-list::-webkit-scrollbar-thumb { background: rgba(108,63,200,0.2); border-radius: 4px; }

  .fcs-option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border: none;
    background: none;
    border-radius: 6px;
    cursor: pointer;
    font-family: 'Jost', sans-serif;
    font-size: 12.5px;
    font-weight: 400;
    color: var(--muted);
    text-align: left;
    transition: background 0.14s, color 0.14s;
  }

  .fcs-option:hover { background: rgba(108,63,200,0.1); color: var(--text); }
  .fcs-active { color: var(--text); background: rgba(108,63,200,0.12); }

  .fcs-opt-prefix { font-size: 14px; flex-shrink: 0; line-height: 1; }

  .fcs-check {
    margin-left: auto;
    color: #A78BFA;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  /* ── Search input ── */
  .tf-search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .tf-search-icon {
    position: absolute;
    left: 12px;
    color: var(--dimmed);
    pointer-events: none;
    flex-shrink: 0;
  }

  .tf-input {
    width: 100%;
    height: 38px;
    background: rgba(255,255,255,0.032);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 0 36px 0 34px;
    font-family: 'Jost', sans-serif;
    font-size: 12.5px;
    font-weight: 300;
    color: var(--text);
    outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .tf-input::placeholder { color: var(--dimmed); }

  .tf-input:focus {
    border-color: var(--border-focus);
    background: rgba(108,63,200,0.06);
    box-shadow: 0 0 0 3px rgba(108,63,200,0.07);
  }

  .tf-search-clear {
    position: absolute;
    right: 10px;
    background: none;
    border: none;
    padding: 4px;
    cursor: pointer;
    color: var(--dimmed);
    display: flex;
    align-items: center;
    border-radius: 4px;
    transition: color 0.15s, background 0.15s;
  }

  .tf-search-clear:hover { color: var(--text); background: rgba(255,255,255,0.06); }

  /* Date inputs */
  .tf-footer {
    padding: 14px 20px 18px;
    border-top: 1px solid var(--border);
  }

  .tf-date-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .tf-date {
    flex: 1;
    padding: 0 12px;
    color-scheme: dark;
  }

  .tf-date-sep {
    font-size: 13px;
    color: var(--dimmed);
    flex-shrink: 0;
  }

  /* ── Mobile ── */
  @media (max-width: 640px) {
    .tf-grid { grid-template-columns: 1fr; gap: 12px; }
    .tf-group-full { grid-column: auto; }
    .tf-date-row { flex-direction: column; gap: 8px; }
    .tf-date-sep { display: none; }
    .tf-date { width: 100%; }
    .tf-panel-head { padding: 14px 16px; }
    .tf-grid { padding: 16px; }
    .tf-footer { padding: 12px 16px 16px; }
  }
`