// features/ecommerce/components/Checkout/CheckoutForm.jsx
import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../../../shared/lib/supabase'

// ── Custom Select (thème light, adapté CheckoutForm) ──────────────────────────
function CustomSelect({ value, onChange, options, placeholder, error }) {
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
    <div ref={ref} className={`cs-root ${open ? 'cs-open' : ''} ${error ? 'cs-error' : ''}`}>
      <button
        type="button"
        className="cs-trigger"
        onClick={() => setOpen(v => !v)}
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
                className={`cs-option ${String(opt.value) === String(value) ? 'cs-option-active' : ''} ${opt.isAutre ? 'cs-option-autre' : ''}`}
                onClick={() => { onChange(opt.value); setOpen(false) }}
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

// ── Field wrapper ─────────────────────────────────────────────────────────────
function Field({ label, error, children }) {
  return (
    <div className="cf-field">
      <label className="cf-label">{label}</label>
      {children}
      {error && <p className="cf-error"><span />{error}</p>}
    </div>
  )
}

const AUTRE_ID = 'autre'

// ── CheckoutForm ──────────────────────────────────────────────────────────────
export default function CheckoutForm({ order, user, onSubmit }) {
  const [form, setForm] = useState({
    nom_complet:  user?.nom_complet || '',
    telephone:    user?.telephone   || '',
    adresse:      '',
    ville:        '',
    ville_autre:  '',
    instructions: '',
  })
  const [errors,         setErrors]         = useState({})
  const [savedAddresses, setSavedAddresses] = useState([])
  const [selectedAddr,   setSelectedAddr]   = useState(null)
  const [zones,          setZones]          = useState([])
  const [selectedZone,   setSelectedZone]   = useState(null)
  const [isAutre,        setIsAutre]        = useState(false)
  const [loading,        setLoading]        = useState(false)

  const fraisProduits = order?.order_items?.reduce((sum, item) => {
    return sum + ((item.product?.frais_livraison || 0) * item.quantite)
  }, 0) || 0

  const fraisZone      = isAutre ? null : (selectedZone?.frais || 0)
  const totalLivraison = isAutre ? null : fraisProduits + (fraisZone || 0)

  useEffect(() => {
    loadZones()
    if (user?.id) loadAddresses()
  }, [user])

  const loadZones = async () => {
    const { data } = await supabase
      .from('delivery_zones')
      .select('id, ville, frais')
      .eq('actif', true)
      .order('ville', { ascending: true })
    if (data) setZones(data)
  }

  const loadAddresses = async () => {
    try {
      const { data, error } = await supabase
        .from('user_addresses')
        .select('id, nom_complet, telephone, adresse_ligne1, ville')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
      if (!error && data?.length) {
        setSavedAddresses(data)
        const def = data.find(a => a.is_default)
        if (def) applyAddress(def)
      }
    } catch (e) { console.error(e) }
  }

  const applyAddress = (addr) => {
    setSelectedAddr(addr.id)
    setForm(p => ({
      ...p,
      nom_complet: addr.nom_complet || p.nom_complet,
      telephone:   addr.telephone   || p.telephone,
      adresse:     addr.adresse_ligne1 || '',
      ville:       addr.ville || '',
    }))
    const match = zones.find(z => z.ville.toLowerCase() === (addr.ville || '').toLowerCase())
    setSelectedZone(match || null)
    setIsAutre(false)
  }

  const savedAddrOptions = [
    { value: 'new', label: '+ Nouvelle adresse' },
    ...savedAddresses.map(a => ({ value: a.id, label: `${a.adresse_ligne1} — ${a.ville}` }))
  ]

  const zoneOptions = [
    ...zones.map(z => ({ value: z.id, label: z.ville })),
    { value: AUTRE_ID, label: 'Autre ville', prefix: '📍', isAutre: true },
  ]

  const handleAddressSelect = (id) => {
    if (id === 'new') {
      setSelectedAddr('new')
      setForm(p => ({
        ...p,
        nom_complet: user?.nom_complet || '',
        telephone:   user?.telephone   || '',
        adresse: '', ville: '', ville_autre: '',
      }))
      setSelectedZone(null)
      setIsAutre(false)
    } else {
      const addr = savedAddresses.find(a => a.id === id)
      if (addr) applyAddress(addr)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleVilleChange = (villeId) => {
    if (villeId === AUTRE_ID) {
      setIsAutre(true)
      setSelectedZone(null)
      setForm(p => ({ ...p, ville: '' }))
    } else {
      setIsAutre(false)
      const zone = zones.find(z => z.id === villeId) || null
      setSelectedZone(zone)
      setForm(p => ({ ...p, ville: zone?.ville || '', ville_autre: '' }))
    }
    if (errors.ville) setErrors(p => ({ ...p, ville: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.nom_complet.trim()) e.nom_complet = 'Requis'
    if (!form.telephone.trim())   e.telephone   = 'Requis'
    if (!form.adresse.trim())     e.adresse     = 'Requis'
    if (!isAutre && !selectedZone) e.ville = 'Sélectionnez une ville de livraison'
    if (isAutre && !form.ville_autre.trim()) e.ville_autre = 'Précisez votre ville'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await onSubmit({
        ...form,
        ville:           isAutre ? form.ville_autre : form.ville,
        frais_zone:      isAutre ? 0 : fraisZone,
        frais_produits:  fraisProduits,
        total_livraison: isAutre ? null : totalLivraison,
        zone_id:         isAutre ? null : (selectedZone?.id || null),
        is_autre_ville:  isAutre,
      })
    } finally {
      setLoading(false)
    }
  }

  const fmtFcfa = (v) => `${(v || 0).toLocaleString('fr-FR')} FCFA`
  const villeSelectValue = isAutre ? AUTRE_ID : (selectedZone?.id || '')

  return (
    <div className="cf-root">
      <style>{CSS}</style>
      <form onSubmit={handleSubmit} noValidate>

        {/* ── Adresse enregistrée ── */}
        {savedAddresses.length > 0 && (
          <div className="cf-saved-addr">
            <div className="cf-saved-label">Utiliser une adresse enregistrée</div>
            <CustomSelect
              value={selectedAddr || 'new'}
              onChange={handleAddressSelect}
              options={savedAddrOptions}
            />
          </div>
        )}

        {/* ── Destinataire ── */}
        <div className="cf-section">
          <p className="cf-section-label">Destinataire</p>
          <div className="cf-row">
            <Field label="Nom complet" error={errors.nom_complet}>
              <input
                name="nom_complet" type="text"
                value={form.nom_complet} onChange={handleChange}
                placeholder="Jean Dupont"
                className={`cf-input${errors.nom_complet ? ' cf-input-err' : ''}`}
              />
            </Field>
            <Field label="Téléphone de contact" error={errors.telephone}>
              <input
                name="telephone" type="tel"
                value={form.telephone} onChange={handleChange}
                placeholder="+229 97 00 00 00"
                className={`cf-input${errors.telephone ? ' cf-input-err' : ''}`}
              />
            </Field>
          </div>
        </div>

        {/* ── Adresse ── */}
        <div className="cf-section">
          <p className="cf-section-label">Adresse de livraison</p>

          <Field label="Adresse" error={errors.adresse}>
            <input
              name="adresse" type="text"
              value={form.adresse} onChange={handleChange}
              placeholder="Rue, numéro, quartier, repère"
              className={`cf-input${errors.adresse ? ' cf-input-err' : ''}`}
            />
          </Field>

          <Field label="Ville de livraison" error={errors.ville}>
            <CustomSelect
              value={villeSelectValue}
              onChange={handleVilleChange}
              options={zoneOptions}
              placeholder="Sélectionner une ville…"
              error={!!errors.ville}
            />
          </Field>

          {/* Champ texte libre si Autre */}
          {isAutre && (
            <div className="cf-autre-block">
              <Field label="Précisez votre ville" error={errors.ville_autre}>
                <input
                  name="ville_autre"
                  type="text"
                  value={form.ville_autre}
                  onChange={handleChange}
                  placeholder="Ex : Abomey, Natitingou, Lokossa…"
                  className={`cf-input${errors.ville_autre ? ' cf-input-err' : ''}`}
                />
              </Field>
              <div className="cf-autre-info">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="8"/>
                  <line x1="12" y1="12" x2="12" y2="16"/>
                </svg>
                Nos équipes vous contacteront après votre commande pour confirmer les frais de livraison vers votre ville.
              </div>
            </div>
          )}

          <Field label="Instructions (optionnel)">
            <textarea
              name="instructions"
              value={form.instructions} onChange={handleChange}
              placeholder="Ex : Après la pharmacie du centre, maison bleue avec portail marron, appelez avant d'arriver"
              rows={6}
              className="cf-input cf-textarea"
            />
          </Field>
        </div>

        {/* ── Récap frais de livraison ── */}
        <div className="cf-delivery-recap">
          <div className="cf-delivery-recap-title">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/>
              <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            Frais de livraison
          </div>

          <div className="cf-delivery-lines">
            {fraisProduits > 0 && (
              <div className="cf-delivery-line">
                <span>Frais de manutention produits</span>
                <span>{fmtFcfa(fraisProduits)}</span>
              </div>
            )}
            <div className="cf-delivery-line">
              <span>
                Frais de zone
                {isAutre
                  ? <span className="cf-zone-pill cf-zone-pill--autre">Autre ville</span>
                  : selectedZone
                    ? <span className="cf-zone-pill">{selectedZone.ville}</span>
                    : <span className="cf-zone-pill cf-zone-pill--empty">ville non sélectionnée</span>
                }
              </span>
              <span className={!isAutre && !selectedZone ? 'cf-delivery-unknown' : ''}>
                {isAutre ? <span className="cf-delivery-tbd">À confirmer</span> : selectedZone ? fmtFcfa(fraisZone) : '—'}
              </span>
            </div>
            <div className="cf-delivery-line cf-delivery-total">
              <span>Total livraison</span>
              <strong>
                {isAutre
                  ? <span className="cf-delivery-tbd">À confirmer</span>
                  : selectedZone ? fmtFcfa(totalLivraison) : '—'
                }
              </strong>
            </div>
          </div>

          {!selectedZone && !isAutre && (
            <p className="cf-delivery-hint">
              Sélectionnez votre ville pour voir les frais de livraison
            </p>
          )}
        </div>

        {/* ── Submit ── */}
        <button type="submit" className="cf-submit" disabled={loading}>
          {loading
            ? <span className="cf-spinner" />
            : <>
                Continuer vers le paiement
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </>
          }
        </button>

      </form>
    </div>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  .cf-root * { box-sizing: border-box; margin: 0; padding: 0; }
  .cf-root {
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    color: #0D0D1C; -webkit-font-smoothing: antialiased;
  }

  .cf-section { padding: 0 0 24px; margin-bottom: 24px; border-bottom: 1px solid #ECEEF3; }
  .cf-section:last-of-type { border-bottom: none; margin-bottom: 0; }
  .cf-section-label {
    font-size: 10.5px; font-weight: 800;
    letter-spacing: 0.12em; text-transform: uppercase;
    color: #0D0D1C; margin-bottom: 16px;
  }

  .cf-saved-addr {
    background: #F4F4FA; border: 1px solid #E0E2EE;
    border-radius: 10px; padding: 14px 16px; margin-bottom: 28px;
  }
  .cf-saved-label {
    font-size: 11.5px; font-weight: 700; color: #4A4A64;
    margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.06em;
  }

  .cf-field { margin-bottom: 14px; }
  .cf-field:last-child { margin-bottom: 0; }
  .cf-label {
    display: block; font-size: 12.5px; font-weight: 600;
    color: #3A3A54; margin-bottom: 7px; letter-spacing: 0.01em;
  }

  .cf-input {
    width: 100%; background: #FAFBFF;
    border: 1.5px solid #D0D4E4; border-radius: 10px;
    padding: 12px 14px; font-size: 14.5px;
    font-family: 'Plus Jakarta Sans', sans-serif; color: #0D0D1C;
    font-weight: 500; outline: none;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  }
  .cf-input::placeholder { color: #B8BCCC; font-weight: 400; }
  .cf-input:hover { border-color: #A8AECE; }
  .cf-input:focus {
    border-color: #4549E8; background: #FFFFFF;
    box-shadow: 0 0 0 4px rgba(69,73,232,0.10);
  }
  .cf-input-err { border-color: #EF4444 !important; }
  .cf-input-err:focus { box-shadow: 0 0 0 4px rgba(239,68,68,0.08) !important; }
  .cf-textarea { resize: none; line-height: 1.5; }

  .cf-error {
    display: flex; align-items: center; gap: 5px;
    font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 6px;
  }
  .cf-error span {
    display: inline-block; width: 4px; height: 4px;
    border-radius: 50%; background: #DC2626; flex-shrink: 0;
  }

  /* ── Custom Select (thème light) ── */
  .cs-root { position: relative; user-select: none; }

  .cs-trigger {
    width: 100%; height: 48px;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 0 14px;
    background: #FAFBFF;
    border: 1.5px solid #D0D4E4; border-radius: 10px;
    cursor: pointer; text-align: left;
    font-family: 'Plus Jakarta Sans', sans-serif;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  }
  .cs-trigger:focus { outline: none; }
  .cs-root.cs-open .cs-trigger {
    border-color: #4549E8; background: #FFFFFF;
    box-shadow: 0 0 0 4px rgba(69,73,232,0.10);
  }
  .cs-root.cs-error .cs-trigger { border-color: #EF4444; }

  .cs-value {
    display: flex; align-items: center; gap: 8px;
    font-size: 14.5px; font-weight: 500; color: #0D0D1C;
    flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .cs-value-prefix { font-size: 15px; line-height: 1; flex-shrink: 0; }
  .cs-placeholder { color: #B8BCCC; font-weight: 400; }

  .cs-arrow {
    color: #A0A4B8; display: flex; align-items: center; flex-shrink: 0;
    transition: transform 0.2s ease;
  }
  .cs-arrow-up { transform: rotate(180deg); }

  .cs-dropdown {
    position: absolute; top: calc(100% + 6px); left: 0; right: 0;
    background: #FFFFFF;
    border: 1.5px solid #D0D4E4; border-radius: 12px;
    box-shadow: 0 12px 40px rgba(13,13,28,0.12), 0 2px 8px rgba(13,13,28,0.06);
    z-index: 100; overflow: hidden;
    animation: cs-in 0.16s ease;
  }
  @keyframes cs-in {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .cs-list {
    padding: 5px; max-height: 220px; overflow-y: auto;
    scrollbar-width: thin; scrollbar-color: #D0D4E4 transparent;
  }
  .cs-list::-webkit-scrollbar { width: 3px; }
  .cs-list::-webkit-scrollbar-thumb { background: #D0D4E4; border-radius: 4px; }

  .cs-option {
    width: 100%; display: flex; align-items: center; gap: 9px;
    padding: 10px 12px; border: none; background: none;
    border-radius: 8px; cursor: pointer;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14px; font-weight: 500; color: #3A3A54; text-align: left;
    transition: background 0.13s, color 0.13s;
  }
  .cs-option:hover { background: #F0F1FD; color: #0D0D1C; }
  .cs-option-active { background: #EEEFFE; color: #4549E8; }
  .cs-option-autre {
    border-top: 1px solid #ECEEF3; margin-top: 4px;
    color: #4549E8; font-weight: 600;
  }
  .cs-option-autre:hover { background: #EEEFFE; }
  .cs-option-prefix { font-size: 15px; flex-shrink: 0; line-height: 1; }
  .cs-option-label { flex: 1; }
  .cs-check { margin-left: auto; color: #4549E8; display: flex; align-items: center; }

  /* ── Autre ville ── */
  .cf-autre-block { margin-top: 14px; }
  .cf-autre-info {
    display: flex; align-items: flex-start; gap: 8px;
    margin-top: 10px; padding: 11px 13px;
    background: #FFF8ED;
    border: 1px solid #FDDEA0;
    border-radius: 10px;
    font-size: 12.5px; font-weight: 500; color: #92600A;
    line-height: 1.55;
  }
  .cf-autre-info svg { flex-shrink: 0; margin-top: 1px; color: #D4930A; }

  .cf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

  /* ── Récap livraison ── */
  .cf-delivery-recap {
    background: #F8F9FF; border: 1px solid #E0E2EE;
    border-radius: 12px; padding: 16px 18px;
    margin-top: 4px; margin-bottom: 28px;
  }
  .cf-delivery-recap-title {
    display: flex; align-items: center; gap: 8px;
    font-size: 11px; font-weight: 800;
    letter-spacing: 0.1em; text-transform: uppercase;
    color: #4A4A64; margin-bottom: 14px;
  }
  .cf-delivery-recap-title svg { color: #6A6A84; flex-shrink: 0; }

  .cf-delivery-lines { display: flex; flex-direction: column; gap: 0; }
  .cf-delivery-line {
    display: flex; justify-content: space-between; align-items: center;
    padding: 9px 0; border-bottom: 1px solid #ECEEF3; font-size: 13px;
  }
  .cf-delivery-line:last-child { border-bottom: none; padding-bottom: 0; }
  .cf-delivery-line span:first-child {
    display: flex; align-items: center; gap: 8px;
    color: #6A6A84; font-weight: 500;
  }
  .cf-delivery-line span:last-child {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12.5px; color: #3A3A54; font-weight: 500;
  }
  .cf-delivery-total {
    margin-top: 4px; padding-top: 12px !important;
    border-top: 1.5px solid #D0D4E4 !important; border-bottom: none !important;
  }
  .cf-delivery-total span:first-child { color: #0D0D1C; font-weight: 700; }
  .cf-delivery-total strong {
    font-family: 'JetBrains Mono', monospace;
    font-size: 14px; font-weight: 700; color: #0D0D1C;
  }
  .cf-delivery-unknown { color: #C0C4D8 !important; }
  .cf-delivery-tbd {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 12px; font-weight: 700;
    color: #D4930A; background: #FFF8ED;
    border: 1px solid #FDDEA0; border-radius: 20px;
    padding: 2px 10px; letter-spacing: 0.02em;
  }

  .cf-zone-pill {
    display: inline-block; font-size: 10px; font-weight: 700;
    background: #EEF0FB; border: 1px solid #D0D4F0;
    color: #4549E8; border-radius: 20px; padding: 2px 8px; letter-spacing: 0.02em;
  }
  .cf-zone-pill--empty { background: #F4F4F4; border-color: #E0E0E0; color: #A0A4B8; }
  .cf-zone-pill--autre { background: #FFF8ED; border-color: #FDDEA0; color: #D4930A; }

  .cf-delivery-hint {
    margin-top: 10px; font-size: 12px; color: #A0A4B8;
    font-weight: 500; font-style: italic;
  }

  /* ── Submit ── */
  .cf-submit {
    width: 100%; height: 52px;
    background: #4549E8; border: none; border-radius: 10px;
    font-size: 15px; font-weight: 700;
    font-family: 'Plus Jakarta Sans', sans-serif;
    color: #fff; cursor: pointer; letter-spacing: 0.01em;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    transition: background 0.15s, box-shadow 0.15s, transform 0.1s;
    box-shadow: 0 4px 14px rgba(69,73,232,0.30);
  }
  .cf-submit:hover  { background: #3538CC; box-shadow: 0 6px 20px rgba(69,73,232,0.38); }
  .cf-submit:active { transform: translateY(1px); box-shadow: 0 2px 8px rgba(69,73,232,0.25); }
  .cf-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .cf-spinner {
    width: 18px; height: 18px;
    border: 2.5px solid rgba(255,255,255,0.3); border-top-color: #fff;
    border-radius: 50%; animation: cfspin 0.65s linear infinite;
  }
  @keyframes cfspin { to { transform: rotate(360deg); } }

  @media (max-width: 480px) {
    .cf-row { grid-template-columns: 1fr; gap: 0; }
  }
`