// ========== TICKET FORM — LUXURY EDITORIAL DARK ==========
// Selects 100% personnalisés (pas de <select> natif)

import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// ── Custom Select ──────────────────────────────────────────
function CustomSelect({ id, value, onChange, options, placeholder, disabled }) {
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

  const handleSelect = (val) => {
    onChange(val)
    setOpen(false)
  }

  return (
    <div
      ref={ref}
      className={`cs-root ${open ? 'cs-open' : ''} ${disabled ? 'cs-disabled' : ''}`}
      id={id}
    >
      <button
        type="button"
        className="cs-trigger"
        onClick={() => !disabled && setOpen(v => !v)}
        disabled={disabled}
        tabIndex={disabled ? -1 : 0}
      >
        <span className={`cs-value ${!selected ? 'cs-placeholder' : ''}`}>
          {selected
            ? <>{selected.prefix && <span className="cs-value-prefix">{selected.prefix}</span>}{selected.label}</>
            : (placeholder || '— Choisir —')
          }
        </span>
        <span className={`cs-arrow ${open ? 'cs-arrow-up' : ''}`}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </span>
      </button>

      {open && (
        <div className="cs-dropdown">
          <div className="cs-list">
            {options.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={`cs-option ${String(opt.value) === String(value) ? 'cs-option-active' : ''}`}
                onClick={() => handleSelect(opt.value)}
              >
                {opt.prefix && <span className="cs-option-prefix">{opt.prefix}</span>}
                <span className="cs-option-label">{opt.label}</span>
                {String(opt.value) === String(value) && (
                  <span className="cs-check">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5"/>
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

// ── Ticket Form ────────────────────────────────────────────
export default function TicketForm({
  categories,
  priorities,
  onSubmit,
  loading = false
}) {
  const [formData, setFormData] = useState({
    sujet: '',
    description: '',
    category_id: categories[0]?.id || '',
    priority_id: ''
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!formData.sujet.trim() || !formData.description.trim()) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }
    setSubmitting(true)
    const result = await onSubmit(formData)
    setSubmitting(false)
    if (result.success) {
      navigate(`/support/ticket/${result.ticket.id}`)
    } else {
      setError(result.error || 'Une erreur est survenue.')
    }
  }

  const categoryOptions = categories.map(cat => ({
    value: cat.id,
    label: cat.nom,
    prefix: cat.icon,
  }))

  const priorityOptions = [
    { value: '', label: 'Aucune priorité' },
    ...priorities.map(p => ({ value: p.id, label: p.nom }))
  ]

  const descLen = formData.description.length
  const sujetLen = formData.sujet.length

  return (
    <>
      <style>{CSS}</style>
      <div className="tf-wrap">
        <form onSubmit={handleSubmit} className="tf-form" noValidate>

          {/* Catégorie + Priorité */}
          <div className="tf-row">
            <div className="tf-group">
              <label className="tf-lbl" htmlFor="tf-category">Catégorie</label>
              <CustomSelect
                id="tf-category"
                value={formData.category_id}
                onChange={val => setFormData({ ...formData, category_id: val })}
                options={categoryOptions}
                disabled={loading}
              />
            </div>

            <div className="tf-group">
              <label className="tf-lbl" htmlFor="tf-priority">
                Priorité
                <span className="tf-optional">optionnel</span>
              </label>
              <CustomSelect
                id="tf-priority"
                value={formData.priority_id}
                onChange={val => setFormData({ ...formData, priority_id: val })}
                options={priorityOptions}
                placeholder="Aucune priorité"
                disabled={loading}
              />
            </div>
          </div>

          {/* Sujet */}
          <div className={`tf-group ${focusedField === 'sujet' ? 'is-focus' : ''}`}>
            <div className="tf-lbl-row">
              <label className="tf-lbl" htmlFor="tf-sujet">Sujet</label>
              <span className="tf-counter">{sujetLen}/100</span>
            </div>
            <input
              id="tf-sujet"
              type="text"
              className="tf-input"
              placeholder="Résumez votre demande en quelques mots"
              value={formData.sujet}
              onChange={e => setFormData({ ...formData, sujet: e.target.value })}
              onFocus={() => setFocusedField('sujet')}
              onBlur={() => setFocusedField(null)}
              disabled={loading}
              maxLength={100}
              required
            />
          </div>

          {/* Description */}
          <div className={`tf-group ${focusedField === 'description' ? 'is-focus' : ''}`}>
            <div className="tf-lbl-row">
              <label className="tf-lbl" htmlFor="tf-description">Description</label>
              <span className="tf-counter">{descLen} car.</span>
            </div>
            <textarea
              id="tf-description"
              className="tf-textarea"
              placeholder="Décrivez votre problème en détail — contexte, étapes pour reproduire, comportement attendu…"
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              onFocus={() => setFocusedField('description')}
              onBlur={() => setFocusedField(null)}
              disabled={loading}
              rows={6}
              required
            />
          </div>

          {/* Error */}
          {error && (
            <div className="tf-error">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="tf-actions">
            <button
              type="button"
              className="tf-btn-secondary"
              onClick={() => navigate('/support')}
              disabled={submitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="tf-btn-primary"
              disabled={submitting}
            >
              <div className="tf-btn-inner">
                {submitting ? (
                  <>
                    <div className="tf-loader" />
                    Création en cours…
                  </>
                ) : (
                  <>
                    Créer le ticket
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </div>
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  :root {
    --violet: #6C3FC8;
    --blue: #2B6FE8;
    --orange: #F97316;
    --bg: #080612;
    --surface: rgba(255,255,255,0.028);
    --border: rgba(255,255,255,0.07);
    --border-focus: rgba(108,63,200,0.52);
    --text: #F0EDF8;
    --muted: rgba(240,237,248,0.35);
    --dimmed: rgba(240,237,248,0.18);
  }

  .tf-wrap {
    position: relative;
    z-index: 1;
    background: rgba(255,255,255,0.022);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 32px;
  }

  .tf-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .tf-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .tf-group {
    display: flex;
    flex-direction: column;
  }

  .tf-lbl-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 7px;
  }

  .tf-lbl {
    display: block;
    font-family: 'Jost', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--dimmed);
    margin-bottom: 7px;
    transition: color 0.2s;
  }

  .tf-group.is-focus .tf-lbl { color: rgba(108,63,200,0.85); }

  .tf-optional {
    font-size: 9.5px;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--dimmed);
    opacity: 0.6;
    margin-left: 6px;
  }

  .tf-counter {
    font-family: 'Jost', sans-serif;
    font-size: 10px;
    color: var(--dimmed);
    opacity: 0.7;
  }

  /* ══ Custom Select ══ */
  .cs-root {
    position: relative;
    user-select: none;
  }

  .cs-trigger {
    width: 100%;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 12px 0 14px;
    background: rgba(255,255,255,0.032);
    border: 1px solid var(--border);
    border-radius: 8px;
    cursor: pointer;
    text-align: left;
    font-family: 'Jost', sans-serif;
    transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
  }

  .cs-trigger:focus { outline: none; }

  .cs-open .cs-trigger {
    background: rgba(108,63,200,0.07);
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(108,63,200,0.08);
  }

  .cs-disabled .cs-trigger {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .cs-value {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13.5px;
    font-weight: 400;
    color: var(--text);
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cs-value-prefix {
    font-size: 15px;
    line-height: 1;
    flex-shrink: 0;
  }

  .cs-placeholder {
    color: var(--dimmed);
    font-weight: 300;
  }

  .cs-arrow {
    color: var(--dimmed);
    display: flex;
    align-items: center;
    flex-shrink: 0;
    transition: transform 0.22s ease;
  }

  .cs-arrow-up { transform: rotate(180deg); }

  /* Dropdown */
  .cs-dropdown {
    position: absolute;
    top: calc(100% + 6px);
    left: 0; right: 0;
    background: #0F0C20;
    border: 1px solid rgba(108,63,200,0.28);
    border-radius: 10px;
    box-shadow: 0 16px 48px rgba(0,0,0,0.55), 0 0 0 1px rgba(108,63,200,0.06);
    z-index: 100;
    overflow: hidden;
    animation: cs-in 0.18s ease;
  }

  @keyframes cs-in {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .cs-list {
    padding: 5px;
    max-height: 220px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(108,63,200,0.25) transparent;
  }

  .cs-list::-webkit-scrollbar { width: 3px; }
  .cs-list::-webkit-scrollbar-track { background: transparent; }
  .cs-list::-webkit-scrollbar-thumb { background: rgba(108,63,200,0.25); border-radius: 4px; }

  .cs-option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px 10px;
    border: none;
    background: none;
    border-radius: 7px;
    cursor: pointer;
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    font-weight: 400;
    color: var(--muted);
    text-align: left;
    transition: background 0.15s, color 0.15s;
  }

  .cs-option:hover {
    background: rgba(108,63,200,0.1);
    color: var(--text);
  }

  .cs-option-active {
    color: var(--text);
    background: rgba(108,63,200,0.12);
  }

  .cs-option-prefix {
    font-size: 15px;
    flex-shrink: 0;
    line-height: 1;
  }

  .cs-option-label { flex: 1; }

  .cs-check {
    margin-left: auto;
    color: #A78BFA;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  /* ══ Text inputs ══ */
  .tf-input,
  .tf-textarea {
    font-family: 'Jost', sans-serif;
    font-size: 13.5px;
    font-weight: 400;
    color: var(--text);
    background: rgba(255,255,255,0.032);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0 14px;
    height: 44px;
    width: 100%;
    outline: none;
    transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
  }

  .tf-input::placeholder,
  .tf-textarea::placeholder {
    color: var(--dimmed);
    font-weight: 300;
  }

  .tf-input:focus,
  .tf-textarea:focus {
    background: rgba(108,63,200,0.07);
    border-color: var(--border-focus);
    box-shadow: 0 0 0 3px rgba(108,63,200,0.08);
  }

  .tf-input:disabled,
  .tf-textarea:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .tf-textarea {
    height: auto;
    padding: 12px 14px;
    resize: vertical;
    min-height: 140px;
    line-height: 1.65;
  }

  /* ══ Error ══ */
  .tf-error {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 13px;
    border: 1px solid rgba(239,68,68,0.2);
    border-radius: 8px;
    background: rgba(239,68,68,0.06);
    animation: shake 0.28s ease;
  }

  @keyframes shake {
    0%,100% { transform: translateX(0); }
    30% { transform: translateX(-5px); }
    70% { transform: translateX(5px); }
  }

  .tf-error span {
    font-family: 'Jost', sans-serif;
    font-size: 12.5px;
    color: rgba(239,68,68,0.85);
  }

  /* ══ Actions ══ */
  .tf-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
    margin-top: 4px;
  }

  .tf-btn-primary,
  .tf-btn-secondary {
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.03em;
    border: none;
    border-radius: 9px;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.25s, background 0.2s;
  }

  .tf-btn-secondary {
    padding: 10px 18px;
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--border);
    color: var(--muted);
  }

  .tf-btn-secondary:hover:not(:disabled) {
    background: rgba(255,255,255,0.07);
    color: var(--text);
  }

  .tf-btn-secondary:disabled { opacity: 0.4; cursor: not-allowed; }

  .tf-btn-primary {
    padding: 10px 22px;
    background: linear-gradient(130deg, var(--violet) 0%, var(--blue) 100%);
    color: #fff;
    position: relative;
    overflow: hidden;
  }

  .tf-btn-primary::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
    transform: translateX(-100%);
    transition: transform 0.55s ease;
  }

  .tf-btn-primary:hover::after { transform: translateX(100%); }

  .tf-btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(108,63,200,0.35);
  }

  .tf-btn-primary:active:not(:disabled) { transform: translateY(0); }

  .tf-btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  .tf-btn-inner {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .tf-loader {
    width: 14px; height: 14px;
    border: 1.5px solid rgba(255,255,255,0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  @media (max-width: 600px) {
    .tf-wrap { padding: 20px 16px; }
    .tf-row { grid-template-columns: 1fr; gap: 16px; }
    .tf-actions { flex-direction: column-reverse; }
    .tf-btn-primary,
    .tf-btn-secondary { width: 100%; justify-content: center; }
    .tf-btn-inner { justify-content: center; }
  }
`