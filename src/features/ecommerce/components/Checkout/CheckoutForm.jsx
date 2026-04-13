// features/ecommerce/components/Checkout/CheckoutForm.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../../../../shared/lib/supabase'

/* ─────────────────────────────────────────────
   FIELD — label + input + error
───────────────────────────────────────────── */
function Field({ label, error, children }) {
  return (
    <div className="cf-field">
      <label className="cf-label">{label}</label>
      {children}
      {error && <p className="cf-error"><span />  {error}</p>}
    </div>
  )
}

/* ─────────────────────────────────────────────
   CHECKOUT FORM (Livraison uniquement)
───────────────────────────────────────────── */
export default function CheckoutForm({ order, user, onSubmit }) {
  const [form, setForm] = useState({
    nom_complet:   user?.nom_complet || '',
    telephone:     user?.telephone   || '',
    adresse:       '',
    ville:         '',
    instructions:  '',
  })
  const [errors,           setErrors]           = useState({})
  const [savedAddresses,   setSavedAddresses]   = useState([])
  const [selectedAddr,     setSelectedAddr]     = useState(null)
  const [loading,          setLoading]          = useState(false)

  useEffect(() => { if (user?.id) loadAddresses() }, [user])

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
  }

  const handleAddressSelect = (e) => {
    const id = e.target.value
    if (id === 'new') {
      setSelectedAddr('new')
      setForm(p => ({ ...p, nom_complet: user?.nom_complet || '', telephone: user?.telephone || '', adresse: '', ville: '' }))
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

  const validate = () => {
    const e = {}
    if (!form.nom_complet.trim()) e.nom_complet = 'Requis'
    if (!form.telephone.trim())   e.telephone   = 'Requis'
    if (!form.adresse.trim())     e.adresse     = 'Requis'
    if (!form.ville.trim())       e.ville       = 'Requis'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try { await onSubmit(form) }
    finally { setLoading(false) }
  }

  return (
    <div className="cf-root">
      <style>{CSS}</style>

      <form onSubmit={handleSubmit} noValidate>

        {/* ── Adresse enregistrée ── */}
        {savedAddresses.length > 0 && (
          <div className="cf-saved-addr">
            <div className="cf-saved-label">Utiliser une adresse enregistrée</div>
            <select
              className="cf-select"
              value={selectedAddr || 'new'}
              onChange={handleAddressSelect}
            >
              <option value="new">+ Nouvelle adresse</option>
              {savedAddresses.map(a => (
                <option key={a.id} value={a.id}>{a.adresse_ligne1} — {a.ville}</option>
              ))}
            </select>
          </div>
        )}

        {/* ── Section : Destinataire ── */}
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

        {/* ── Section : Adresse ── */}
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
          <Field label="Ville" error={errors.ville}>
            <input
              name="ville" type="text"
              value={form.ville} onChange={handleChange}
              placeholder="Cotonou"
              className={`cf-input${errors.ville ? ' cf-input-err' : ''}`}
            />
          </Field>
          <Field label="Instructions (optionnel)">
            <textarea
              name="instructions"
              value={form.instructions} onChange={handleChange}
              placeholder="Code d'entrée, étage, point de repère…"
              rows={2}
              className="cf-input cf-textarea"
            />
          </Field>
        </div>

        {/* ── Frais de livraison notice ── */}
        <div className="cf-delivery-notice">
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
          </svg>
          <span>Frais de livraison <strong>payés à la livraison</strong> — calculés selon votre zone</span>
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

/* ── CSS ── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .cf-root * { box-sizing: border-box; margin: 0; padding: 0; }
  .cf-root {
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    color: #0D0D1C;
    -webkit-font-smoothing: antialiased;
  }

  /* Section */
  .cf-section { padding: 0 0 24px; margin-bottom: 24px; border-bottom: 1px solid #ECEEF3; }
  .cf-section:last-of-type { border-bottom: none; margin-bottom: 0; }
  .cf-section-label {
    font-size: 10.5px; font-weight: 800;
    letter-spacing: 0.12em; text-transform: uppercase;
    color: #0D0D1C; margin-bottom: 16px;
  }

  /* Saved addresses */
  .cf-saved-addr {
    background: #F4F4FA; border: 1px solid #E0E2EE;
    border-radius: 10px; padding: 14px 16px;
    margin-bottom: 28px;
  }
  .cf-saved-label {
    font-size: 11.5px; font-weight: 700; color: #4A4A64;
    margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.06em;
  }

  /* Field */
  .cf-field { margin-bottom: 14px; }
  .cf-field:last-child { margin-bottom: 0; }
  .cf-label {
    display: block; font-size: 12.5px; font-weight: 600;
    color: #3A3A54; margin-bottom: 7px; letter-spacing: 0.01em;
  }

  /* Input */
  .cf-input {
    width: 100%; background: #FAFBFF;
    border: 1.5px solid #D0D4E4; border-radius: 10px;
    padding: 12px 14px; font-size: 14.5px;
    font-family: 'Plus Jakarta Sans', sans-serif; color: #0D0D1C;
    font-weight: 500; outline: none;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  }
  .cf-input::placeholder { color: #B8BCCC; font-weight: 400; }
  .cf-input:hover   { border-color: #A8AECE; }
  .cf-input:focus   {
    border-color: #4549E8; background: #FFFFFF;
    box-shadow: 0 0 0 4px rgba(69,73,232,0.10);
  }
  .cf-input-err { border-color: #EF4444; }
  .cf-input-err:focus { box-shadow: 0 0 0 4px rgba(239,68,68,0.08); }
  .cf-textarea { resize: none; line-height: 1.5; }

  /* Error */
  .cf-error {
    display: flex; align-items: center; gap: 5px;
    font-size: 12px; font-weight: 600; color: #DC2626; margin-top: 6px;
  }
  .cf-error span {
    display: inline-block; width: 4px; height: 4px;
    border-radius: 50%; background: #DC2626; flex-shrink: 0;
  }

  /* Select */
  .cf-select {
    width: 100%; background: #FFFFFF;
    border: 1.5px solid #D0D4E4; border-radius: 8px;
    padding: 10px 36px 10px 13px; font-size: 13.5px;
    font-family: 'Plus Jakarta Sans', sans-serif; color: #3A3A54;
    font-weight: 500; outline: none; cursor: pointer; appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23A0A4B8' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 13px center;
    transition: border-color 0.15s;
  }
  .cf-select:focus { border-color: #4549E8; outline: none; }

  /* Row */
  .cf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

  /* Delivery notice */
  .cf-delivery-notice {
    display: flex; align-items: flex-start; gap: 10px;
    background: #FFFBEB; border: 1px solid #FDE68A;
    border-radius: 10px; padding: 13px 16px;
    font-size: 13px; color: #92400E; font-weight: 500;
    margin-top: 4px; margin-bottom: 28px;
    line-height: 1.5;
  }
  .cf-delivery-notice svg { flex-shrink: 0; color: #D97706; margin-top: 1px; }
  .cf-delivery-notice strong { font-weight: 700; color: #B45309; }

  /* Submit */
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