// features/ecommerce/components/Checkout/CheckoutPage.jsx
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../../../shared/lib/supabase'
import { useAuthContext } from '../../../../shared/contexts/AuthContext'
import { useProducts } from '../../hooks/useProducts'
import CheckoutForm from './CheckoutForm'
import FedaPayWidget from './FedaPayWidget'

const ACADEMY_PROMO_FACTOR = 2

const AFRICAN_COUNTRIES = [
  { value: 'za', label: 'Afrique du Sud',      flag: '🇿🇦' },
  { value: 'dz', label: 'Algérie',             flag: '🇩🇿' },
  { value: 'ao', label: 'Angola',              flag: '🇦🇴' },
  { value: 'bj', label: 'Bénin',               flag: '🇧🇯' },
  { value: 'bw', label: 'Botswana',            flag: '🇧🇼' },
  { value: 'bf', label: 'Burkina Faso',        flag: '🇧🇫' },
  { value: 'bi', label: 'Burundi',             flag: '🇧🇮' },
  { value: 'cm', label: 'Cameroun',            flag: '🇨🇲' },
  { value: 'cv', label: 'Cap-Vert',            flag: '🇨🇻' },
  { value: 'cf', label: 'Centrafrique',        flag: '🇨🇫' },
  { value: 'km', label: 'Comores',             flag: '🇰🇲' },
  { value: 'cg', label: 'Congo-Brazzaville',   flag: '🇨🇬' },
  { value: 'cd', label: 'Congo (RDC)',         flag: '🇨🇩' },
  { value: 'ci', label: "Côte d'Ivoire",       flag: '🇨🇮' },
  { value: 'dj', label: 'Djibouti',            flag: '🇩🇯' },
  { value: 'eg', label: 'Égypte',              flag: '🇪🇬' },
  { value: 'er', label: 'Érythrée',            flag: '🇪🇷' },
  { value: 'sz', label: 'Eswatini',            flag: '🇸🇿' },
  { value: 'et', label: 'Éthiopie',            flag: '🇪🇹' },
  { value: 'ga', label: 'Gabon',               flag: '🇬🇦' },
  { value: 'gm', label: 'Gambie',              flag: '🇬🇲' },
  { value: 'gh', label: 'Ghana',               flag: '🇬🇭' },
  { value: 'gn', label: 'Guinée',              flag: '🇬🇳' },
  { value: 'gw', label: 'Guinée-Bissau',       flag: '🇬🇼' },
  { value: 'gq', label: 'Guinée équatoriale',  flag: '🇬🇶' },
  { value: 'ke', label: 'Kenya',               flag: '🇰🇪' },
  { value: 'ls', label: 'Lesotho',             flag: '🇱🇸' },
  { value: 'lr', label: 'Liberia',             flag: '🇱🇷' },
  { value: 'ly', label: 'Libye',               flag: '🇱🇾' },
  { value: 'mg', label: 'Madagascar',          flag: '🇲🇬' },
  { value: 'mw', label: 'Malawi',              flag: '🇲🇼' },
  { value: 'ml', label: 'Mali',                flag: '🇲🇱' },
  { value: 'ma', label: 'Maroc',               flag: '🇲🇦' },
  { value: 'mu', label: 'Maurice',             flag: '🇲🇺' },
  { value: 'mr', label: 'Mauritanie',          flag: '🇲🇷' },
  { value: 'mz', label: 'Mozambique',          flag: '🇲🇿' },
  { value: 'na', label: 'Namibie',             flag: '🇳🇦' },
  { value: 'ne', label: 'Niger',               flag: '🇳🇪' },
  { value: 'ng', label: 'Nigéria',             flag: '🇳🇬' },
  { value: 'ug', label: 'Ouganda',             flag: '🇺🇬' },
  { value: 'rw', label: 'Rwanda',              flag: '🇷🇼' },
  { value: 'st', label: 'São Tomé-et-Principe', flag: '🇸🇹' },
  { value: 'sn', label: 'Sénégal',             flag: '🇸🇳' },
  { value: 'sc', label: 'Seychelles',          flag: '🇸🇨' },
  { value: 'sl', label: 'Sierra Leone',        flag: '🇸🇱' },
  { value: 'so', label: 'Somalie',             flag: '🇸🇴' },
  { value: 'sd', label: 'Soudan',              flag: '🇸🇩' },
  { value: 'ss', label: 'Soudan du Sud',       flag: '🇸🇸' },
  { value: 'tz', label: 'Tanzanie',            flag: '🇹🇿' },
  { value: 'td', label: 'Tchad',               flag: '🇹🇩' },
  { value: 'tg', label: 'Togo',                flag: '🇹🇬' },
  { value: 'tn', label: 'Tunisie',             flag: '🇹🇳' },
  { value: 'zm', label: 'Zambie',              flag: '🇿🇲' },
  { value: 'zw', label: 'Zimbabwe',            flag: '🇿🇼' },
  { value: 'other', label: 'Autre pays',       flag: '🌍' },
]

const SECTEURS = [
  { value: 'tech',         label: 'Technologie / IT' },
  { value: 'marketing',    label: 'Marketing / Communication' },
  { value: 'finance',      label: 'Finance / Comptabilité' },
  { value: 'commerce',     label: 'Commerce / Vente' },
  { value: 'sante',        label: 'Santé' },
  { value: 'education',    label: 'Éducation / Formation' },
  { value: 'agriculture',  label: 'Agriculture / Agroalimentaire' },
  { value: 'artisanat',    label: 'Artisanat / Art' },
  { value: 'ingenierie',   label: 'Ingénierie / Industrie' },
  { value: 'droit',        label: 'Droit / Juridique' },
  { value: 'rh',           label: 'Ressources humaines' },
  { value: 'logistique',   label: 'Logistique / Transport' },
  { value: 'tourisme',     label: 'Hôtellerie / Tourisme' },
  { value: 'etudiant',     label: 'Étudiant(e) / En reconversion' },
  { value: 'autre',        label: 'Autre' },
]

/* ─────────────────────────────────────────────
   ACADEMY — MENU (3 items)
───────────────────────────────────────────── */
const ACADEMY_MENU_ITEMS = [
  {
    key: 'discover',
    label: 'Découvrir Afrignity Academy',
    action: 'noop',
    icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>,
  },
  {
    key: 'contact',
    label: 'Nous contacter',
    action: 'noop',
    icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M4 4h16v16H4z" /><path d="M22 6l-10 7L2 6" /></svg>,
  },
  {
    key: 'home',
    label: "Accéder à l'accueil",
    action: 'navigate',
    to: '/',
    icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
  },
]

function StepIndicator({ current }) {
  const steps = [
    { n: 1, label: 'Livraison' },
    { n: 2, label: 'Paiement' },
    { n: 3, label: 'Confirmation' },
  ]
  return (
    <div className="si-wrap">
      {steps.map((s, i) => {
        const state = s.n < current ? 'done' : s.n === current ? 'active' : 'idle'
        return (
          <div key={s.n} className="si-item">
            <div className={`si-step si-${state}`}>
              <span className="si-num">
                {state === 'done'
                  ? <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12l5 5L20 7" /></svg>
                  : s.n}
              </span>
              <span className="si-label">{s.label}</span>
            </div>
            {i < steps.length - 1 && <div className="si-line" />}
          </div>
        )
      })}
    </div>
  )
}

function OrderSummary({ order, deliveryInfo }) {
  if (!order) return null

  const fmtFcfa = (v) => `${(v || 0).toLocaleString('fr-FR')} FCFA`

  const sousTotal = order.order_items?.reduce((s, i) => s + (i.prix_unitaire * i.quantite), 0) || 0
  const fraisProduits = deliveryInfo?.frais_produits ?? null
  const fraisZone = deliveryInfo?.frais_zone ?? null
  const totalLivraison = deliveryInfo?.total_livraison ?? null
  const ville = deliveryInfo?.ville ?? null
  const grandTotal = totalLivraison !== null ? sousTotal + totalLivraison : sousTotal

  return (
    <div className="os-card">
      <div className="os-head">
        <span className="os-title">Récapitulatif</span>
        {order.numero_commande && (
          <span className="os-ref">#{order.numero_commande}</span>
        )}
      </div>

      <div className="os-items">
        {order.order_items?.map(item => (
          <div key={item.id} className="os-item">
            <div className="os-item-l">
              <span className="os-qty">×{item.quantite}</span>
              <span className="os-name">{item.product?.nom}</span>
            </div>
            <span className="os-price">{fmtFcfa(item.prix_unitaire * item.quantite)}</span>
          </div>
        ))}
      </div>

      <div className="os-totals">
        <div className="os-row">
          <span>Sous-total articles</span>
          <span>{fmtFcfa(sousTotal)}</span>
        </div>

        {fraisProduits !== null && fraisProduits > 0 && (
          <div className="os-row">
            <span>Frais manutention</span>
            <span>{fmtFcfa(fraisProduits)}</span>
          </div>
        )}

        <div className="os-row os-delivery-row">
          <span>
            Livraison
            {ville && <span className="os-zone-pill">{ville}</span>}
          </span>
          {fraisZone !== null
            ? <span>{fmtFcfa(fraisZone)}</span>
            : <span className="os-delivery-badge">Sélectionnez une ville</span>
          }
        </div>

        <div className="os-grand">
          <span>Total TTC</span>
          <strong>{fmtFcfa(grandTotal)}</strong>
        </div>
      </div>

      <div className="os-trust">
        <div className="os-trust-row">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Paiement 100 % sécurisé</span>
        </div>
        <div className="os-trust-row">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M5 12l5 5L20 7" />
          </svg>
          <span>Confirmation par SMS</span>
        </div>
        <div className="os-trust-row">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
          </svg>
          <span>Livraison 24 – 48h sur Cotonou & Calavi</span>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   ACADEMY — HEADER (avec badge vérifié)
───────────────────────────────────────────── */
function CheckoutAcademyHeader({ menuOpen, onMenuToggle, scrolled }) {
  return (
    <header className={`cpa-header ${menuOpen ? 'is-open' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="cpa-header-inner">
        <div className="cpa-brand" aria-label="Afrignity Academy — compte vérifié">
          <span className="cpa-brand-main">AFRIGNITY</span>
          <span className="cpa-brand-sub">Academy</span>
          {/* Badge compte vérifié */}
          <span className="cpa-verified" title="Compte vérifié" aria-label="Compte vérifié">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </span>
        </div>

        <button
          className={`cpa-burger ${menuOpen ? 'is-open' : ''}`}
          onClick={onMenuToggle}
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          <span className="cpa-burger-lines">
            <span className="cpa-burger-line cpa-burger-line-1" />
            <span className="cpa-burger-line cpa-burger-line-2" />
            <span className="cpa-burger-line cpa-burger-line-3" />
          </span>
        </button>
      </div>
    </header>
  )
}

function CheckoutAcademySkeleton() {
  return (
    <div className="cpa-root">
      <style>{ACADEMY_CSS}</style>
      <CheckoutAcademyHeader menuOpen={false} onMenuToggle={() => {}} scrolled={false} />
      <div className="cpa-body">
        <div className="cpa-card">
          <div className="cpa-hero cpa-hero--skeleton">
            <div className="cpa-book-wrap">
              <div className="cpa-book-sk cpa-bone" />
            </div>
            <div className="cpa-sk-title cpa-bone" />
            <div className="cpa-sk-tag cpa-bone" />
          </div>
          <div className="cpa-rule" />
          <div className="cpa-sk-fine cpa-bone" />
          <div className="cpa-rule" />
          <div className="cpa-sk-fine cpa-bone" style={{ height: 46 }} />
          <div className="cpa-sk-fine cpa-bone" style={{ height: 46 }} />
          <div className="cpa-sk-fine cpa-bone" style={{ height: 46 }} />
        </div>
      </div>
    </div>
  )
}

function AcademyField({ label, hint, error, children }) {
  return (
    <div className="cpa-field">
      <label className="cpa-label">
        {label}
        {hint && <span className="cpa-label-hint">{hint}</span>}
      </label>
      {children}
      {error && <p className="cpa-error">{error}</p>}
    </div>
  )
}

function AcademySelect({ value, onChange, options, placeholder, error }) {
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
    <div ref={ref} className={`cpa-sel ${open ? 'is-open' : ''} ${error ? 'is-error' : ''}`}>
      <button
        type="button"
        className="cpa-sel-trigger"
        onClick={() => setOpen(v => !v)}
      >
        <span className={`cpa-sel-value ${!selected ? 'is-placeholder' : ''}`}>
          {selected ? (
            <>
              {selected.flag && <span className="cpa-sel-flag">{selected.flag}</span>}
              {selected.label}
            </>
          ) : placeholder}
        </span>
        <span className={`cpa-sel-arrow ${open ? 'is-up' : ''}`}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="cpa-sel-dropdown">
          <div className="cpa-sel-list">
            {options.map(opt => (
              <button
                key={opt.value}
                type="button"
                className={`cpa-sel-option ${String(opt.value) === String(value) ? 'is-active' : ''}`}
                onClick={() => { onChange(opt.value); setOpen(false) }}
              >
                {opt.flag && <span className="cpa-sel-flag">{opt.flag}</span>}
                <span className="cpa-sel-option-label">{opt.label}</span>
                {String(opt.value) === String(value) && (
                  <span className="cpa-sel-check">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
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

function CheckoutAcademyPanel({ order, user, navigate, orderId }) {
  const [phase, setPhase] = useState('pay')
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const [form, setForm] = useState({
    nom_complet: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    telephone: user?.phone || '',
    pays: '',
    age: '',
    secteur: '',
    motivation: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(() => {
        const y = window.scrollY
        setScrolled(prev => (prev ? y > 4 : y > 20))
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const scrollY = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.left = ''
      document.body.style.right = ''
      document.body.style.overflow = ''
      window.scrollTo(0, scrollY)
    }
  }, [menuOpen])

  const course = order.order_items?.[0]
  const courseName = course?.product?.nom || 'Formation'
  const courseTag = course?.product?.categorie || null
  const montant = order.order_items?.reduce((s, i) => s + (i.prix_unitaire * i.quantite), 0) || 0
  const montantBarre = montant * ACADEMY_PROMO_FACTOR
  const fmt = (v) => `${(v || 0).toLocaleString('fr-FR')} FCFA`

  const goToOrder = () => navigate(`/commandes/${orderId}`)

  const handleMenuNavigate = (item) => {
    setMenuOpen(false)
    if (item.action === 'navigate' && item.to) navigate(item.to)
    // 'noop' : on ferme juste le menu, aucune navigation
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSelectChange = (name) => (value) => {
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }))
  }

  const emailOk = /^\S+@\S+\.\S+$/.test(form.email.trim())
  const phoneOk = form.telephone.replace(/\D/g, '').length >= 6
  const ageNum  = parseInt(form.age, 10)
  const ageOk   = Number.isFinite(ageNum) && ageNum >= 14 && ageNum <= 100

  const formValid =
    form.nom_complet.trim().length > 0 &&
    emailOk &&
    phoneOk &&
    !!form.pays &&
    ageOk &&
    !!form.secteur &&
    form.motivation.trim().length > 24
  const handleAttemptPay = () => {
    const e = {}
    if (!form.nom_complet.trim()) e.nom_complet = 'Requis'
    if (!form.email.trim()) e.email = 'Requis'
    else if (!emailOk) e.email = 'Email invalide'
    if (!form.telephone.trim()) e.telephone = 'Requis'
    else if (!phoneOk) e.telephone = 'Numéro trop court'
    if (!form.pays) e.pays = 'Sélectionnez votre pays'
    if (!form.age) e.age = 'Requis'
    else if (!ageOk) e.age = 'Âge invalide (14–100)'
    if (!form.secteur) e.secteur = 'Sélectionnez votre secteur'
    if (!form.motivation.trim()) e.motivation = 'Requis'
    else if (form.motivation.trim().length < 25) e.motivation = 'Minimum 25 caractères'
    setErrors(e)

    if (Object.keys(e).length > 0) {
      const firstKey = Object.keys(e)[0]
      const el = document.querySelector(`[name="${firstKey}"]`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.focus?.()
    }
  }

  return (
    <div className="cpa-root">
      <style>{ACADEMY_CSS}</style>

      <CheckoutAcademyHeader
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen(o => !o)}
        scrolled={scrolled}
      />

      <div
        className={`cpa-menu-panel ${menuOpen ? 'open' : ''}`}
        style={{ top: 64 }}
      >
        <nav className="cpa-menu-list">
          {ACADEMY_MENU_ITEMS.map((item, i) => (
            <button
              key={item.key}
              className="cpa-menu-item"
              style={{ transitionDelay: menuOpen ? `${90 + i * 55}ms` : '0ms' }}
              onClick={() => handleMenuNavigate(item)}
            >
              <span className="cpa-menu-item-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {menuOpen && (
        <div className="cpa-menu-overlay" onClick={() => setMenuOpen(false)} />
      )}

      <div className="cpa-body">
        <div className="cpa-card">
          {phase === 'pay' ? (
            <>
              <div className="cpa-hero">
                <div className="cpa-book-wrap">
                  <div className="cpa-book">
                    <div className="cpa-book-spine" />
                    <div className="cpa-book-pages" />
                    <div
                      className="cpa-book-cover"
                      style={{ backgroundImage: "url('/academy-hero-mobile-head-up.webp')" }}
                    />
                  </div>
                </div>

                <h1 className="cpa-title">{courseName}</h1>
                <p className="cpa-tag">{courseTag || 'Degree 01 · Module 1'}</p>
              </div>

              <div className="cpa-rule" />

              <p className="cpa-fine">
                Ce règlement vous donne immédiatement accès au module 1. Après son étude et le test de sélection, vous êtes retenu
                pour poursuivre la formation ou intégralement remboursé.
              </p>

              <div className="cpa-rule" />

              {/* ── Note de confiance (compacte) ── */}
              <div className="cpa-trust-note">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <p>
                  Informations recueillies par <strong>GCR SARL</strong> dans le seul cadre du traitement de votre commande. Confidentialité garantie.
                </p>
              </div>

              {/* ── Formulaire candidat ── */}
              <div className="cpa-form">
                <AcademyField label="Nom complet" error={errors.nom_complet}>
                  <input
                    name="nom_complet"
                    type="text"
                    value={form.nom_complet}
                    onChange={handleChange}
                    placeholder="Jean Dupont"
                    className={`cpa-input${errors.nom_complet ? ' cpa-input-err' : ''}`}
                    autoComplete="name"
                  />
                </AcademyField>

                <AcademyField label="Adresse email" error={errors.email}>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="vous@exemple.com"
                    className={`cpa-input${errors.email ? ' cpa-input-err' : ''}`}
                    autoComplete="email"
                  />
                </AcademyField>

                <AcademyField label="Téléphone" error={errors.telephone}>
                  <input
                    name="telephone"
                    type="tel"
                    value={form.telephone}
                    onChange={handleChange}
                    placeholder="+229 97 00 00 00"
                    className={`cpa-input${errors.telephone ? ' cpa-input-err' : ''}`}
                    autoComplete="tel"
                  />
                </AcademyField>

                <AcademyField label="Pays de résidence" error={errors.pays}>
                  <AcademySelect
                    value={form.pays}
                    onChange={handleSelectChange('pays')}
                    options={AFRICAN_COUNTRIES}
                    placeholder="Sélectionner votre pays…"
                    error={!!errors.pays}
                  />
                </AcademyField>

                <AcademyField label="Âge" error={errors.age}>
                  <input
                    name="age"
                    type="number"
                    inputMode="numeric"
                    min="14"
                    max="100"
                    value={form.age}
                    onChange={handleChange}
                    placeholder="Ex : 24"
                    className={`cpa-input${errors.age ? ' cpa-input-err' : ''}`}
                  />
                </AcademyField>

                <AcademyField label="Secteur d'activité" error={errors.secteur}>
                  <AcademySelect
                    value={form.secteur}
                    onChange={handleSelectChange('secteur')}
                    options={SECTEURS}
                    placeholder="Sélectionner votre secteur…"
                    error={!!errors.secteur}
                  />
                </AcademyField>

                <AcademyField
                  label="Motivation"
                  error={errors.motivation}
                >
                  <textarea
                    name="motivation"
                    value={form.motivation}
                    onChange={handleChange}
                    placeholder="En quelques mots, pourquoi souhaitez-vous rejoindre cette formation ?"
                    rows={3}
                    className="cpa-input cpa-textarea"
                  />
                </AcademyField>
              </div>
            </>
          ) : (
            <>
              <div className="cpa-check">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12l5 5L20 7" />
                </svg>
              </div>
              <h1 className="cpa-title">Candidature validée</h1>
              <p className="cpa-tag">{courseName}</p>
              <p className="cpa-fine cpa-fine-standalone">
                Nous revenons vers vous avec la décision d'admission. Si elle est favorable,
                l'accès au module 1 sera immédiat ; sinon, le montant réglé vous sera remboursé.
              </p>
              <div className="cpa-rule" />
              <button className="cpa-btn" onClick={goToOrder}>Suivre ma candidature</button>
            </>
          )}
        </div>
      </div>

      {phase === 'pay' && (
        <div className="cpa-cta-bar">
          <div className="cpa-cta-bar-inner">
            <div className="cpa-row cpa-row-price">
              <span className="cpa-row-price-label">Frais d'inscription'</span>
              <span className="cpa-price-values">
                <s className="cpa-price-old">{fmt(montantBarre)}</s>
                <strong className="cpa-price-now">{fmt(montant)}</strong>
              </span>
            </div>

            <div className="cpa-pay-slot">
              {formValid ? (
                <FedaPayWidget
                  key={`fp-${form.nom_complet}|${form.email}|${form.telephone}|${form.pays}|${form.age}|${form.secteur}`}
                  amount={montant}
                  description={`Candidature — ${courseName}`}
                  orderId={order.id}
                  customerInfo={{
                    fullName: form.nom_complet,
                    email: form.email,
                    phone: form.telephone,
                  }}
                  isDigital={true}
                  onSuccess={() => setPhase('done')}
                />
              ) : (
                <button
                  type="button"
                  className="cpa-pay-placeholder"
                  onClick={handleAttemptPay}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>Postuler</span>
                </button>
              )}
            </div>

            <p className="cpa-trust">Paiement sécurisé · propulsé par FedaPay</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CheckoutPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const { orders, loadUserOrders, loading: ordersLoading } = useProducts()

  const [order, setOrder] = useState(null)
  const [shippingAddress, setShippingAddress] = useState(null)
  const [deliveryInfo, setDeliveryInfo] = useState(null)
  const isAllDigital = order?.order_items?.every(item => item.product?.is_digital)
  const [step, setStep] = useState(1)
  const [downloadUrl, setDownloadUrl] = useState(null)
  const [updatingOrder, setUpdatingOrder] = useState(false)

  const [academySkeletonDone, setAcademySkeletonDone] = useState(false)

  const contentRef = useRef(null)

  useEffect(() => { if (orderId && user) loadUserOrders() }, [orderId, user])

  useEffect(() => {
    if (orders.length && orderId) {
      const found = orders.find(o => o.id === orderId)
      if (!found) { navigate('/boutique'); return }
      setOrder(found)
      const allDigital = found.order_items?.every(item => item.product?.is_digital)
      if (allDigital) setStep(2)
    }
  }, [orders, orderId])

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [step])

  useEffect(() => {
    if (!order) return
    const academyOrder = order.order_items?.some(item => item.product?.is_unlock_product)
    if (!academyOrder) return
    setAcademySkeletonDone(false)
    const t = setTimeout(() => setAcademySkeletonDone(true), 1100)
    return () => clearTimeout(t)
  }, [order?.id])

  const handleDeliverySubmit = async (addressData) => {
    const { frais_zone, frais_produits, total_livraison, zone_id, ...addrFields } = addressData
    setShippingAddress(addrFields)
    setDeliveryInfo({ frais_zone, frais_produits, total_livraison, ville: addrFields.ville })

    setUpdatingOrder(true)
    try {
      await supabase
        .from('orders')
        .update({
          frais_livraison: total_livraison,
          adresse_livraison: {
            nom_complet: addrFields.nom_complet,
            telephone: addrFields.telephone,
            adresse: addrFields.adresse,
            ville: addrFields.ville,
            instructions: addrFields.instructions,
            zone_id,
          },
          updated_at: new Date(),
        })
        .eq('id', orderId)
    } catch (e) {
      console.error('Erreur mise à jour livraison:', e)
    } finally {
      setUpdatingOrder(false)
    }

    setStep(2)
  }

  if (ordersLoading || !order) {
    return (
      <div className="cp-loading">
        <style>{GLOBAL_CSS}</style>
        <span className="cp-spinner-ring" />
        <p>Chargement…</p>
      </div>
    )
  }

  const isAcademy = order.order_items?.some(item => item.product?.is_unlock_product)
  if (isAcademy) {
    if (!academySkeletonDone) return <CheckoutAcademySkeleton />
    return (
      <CheckoutAcademyPanel
        order={order}
        user={user}
        navigate={navigate}
        orderId={orderId}
      />
    )
  }

  const sousTotal = order.order_items?.reduce((s, i) => s + (i.prix_unitaire * i.quantite), 0) || 0
  const totalLivraison = deliveryInfo?.total_livraison || 0
  const montantPaiement = sousTotal + totalLivraison

  const stepTitles = {
    1: { title: 'Adresse de livraison', sub: 'Où souhaitez-vous être livré ?' },
    2: { title: 'Paiement Mobile Money', sub: 'Confirmez le paiement depuis votre téléphone' },
    3: { title: 'Commande confirmée', sub: 'Merci, votre commande a bien été enregistrée' },
  }

  return (
    <div className="cp-root">
      <style>{GLOBAL_CSS}</style>

      <header className="cp-topbar">
        <div className="cp-topbar-inner">
          <button className="cp-back" onClick={() => {
            const minStep = isAllDigital ? 2 : 1
            step > minStep ? setStep(s => s - 1) : navigate(-1)
          }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            {step > 1 ? 'Étape précédente' : 'Retour'}
          </button>
          <StepIndicator current={step} />
          <div className="cp-topbar-spacer" />
        </div>
      </header>

      <div className="cp-body">
        <div className="cp-grid">

          <div className="cp-main" ref={contentRef}>
            <div className="cp-step-header">
              <div className="cp-step-num-badge">{step}</div>
              <div>
                <h1 className="cp-step-title">{stepTitles[step].title}</h1>
                <p className="cp-step-sub">{stepTitles[step].sub}</p>
              </div>
            </div>

            {step === 1 && (
              <div className="cp-panel">
                <CheckoutForm
                  order={order}
                  user={user}
                  onSubmit={handleDeliverySubmit}
                />
              </div>
            )}

            {step === 2 && (
              <div className="cp-panel">
                {updatingOrder ? (
                  <div className="cp-updating">
                    <span className="cp-spinner-ring" />
                    <p>Mise à jour de la commande…</p>
                  </div>
                ) : (
                  <>
                    <div className="cp-pay-meta">
                      <span className="cp-secure-pill">
                        <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Sécurisé
                      </span>
                      <span className="cp-pay-provider">Propulsé par FedaPay</span>
                    </div>

                    <div className="cp-amount-recap">
                      <span>Montant à payer</span>
                      <strong>{montantPaiement.toLocaleString('fr-FR')} FCFA</strong>
                    </div>

                    <FedaPayWidget
                      amount={montantPaiement}
                      description={`Commande ${order.numero_commande || order.id.slice(0, 8)}`}
                      orderId={order.id}
                      customerInfo={{
                        fullName: shippingAddress?.nom_complet,
                        email: user?.email,
                        phone: shippingAddress?.telephone,
                      }}
                      isDigital={isAllDigital}
                      onSuccess={(url) => { setDownloadUrl(url); setStep(3) }}
                    />
                  </>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="cp-panel cp-confirm">
                <div className="cp-confirm-icon">
                  <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                </div>
                <h2 className="cp-confirm-title">Commande reçue</h2>
                <p className="cp-confirm-text">
                  {isAllDigital
                    ? 'Votre paiement a été confirmé. Vous pouvez télécharger votre eBook ci-dessous.'
                    : <>Un SMS de confirmation a été envoyé au <strong>{shippingAddress?.telephone}</strong>. Notre équipe vous contactera pour organiser la livraison.</>
                  }
                </p>
                {isAllDigital
                  ? (
                    <button
                      className="cp-confirm-btn"
                      onClick={() => downloadUrl ? window.open(downloadUrl, '_blank') : navigate(`/commandes/${orderId}`)}
                    >
                      <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                      </svg>
                      Télécharger mon eBook
                    </button>
                  ) : (
                    <button className="cp-confirm-btn" onClick={() => navigate(`/commandes/${orderId}`)}>
                      Suivre ma commande
                    </button>
                  )
                }
              </div>
            )}
          </div>

          <aside className="cp-aside">
            <OrderSummary order={order} deliveryInfo={deliveryInfo} />
          </aside>

        </div>
      </div>
    </div>
  )
}

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { overflow-x: hidden; scrollbar-width: none; -ms-overflow-style: none; }
  html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }

  .cp-root {
    min-height: 100vh; background: #ECEEF3;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    color: #0D0D1C; -webkit-font-smoothing: antialiased; overflow-x: hidden;
  }

  .cp-loading, .cp-updating {
    min-height: 100vh; background: #ECEEF3;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 16px;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }
  .cp-updating { min-height: 120px; }
  .cp-spinner-ring {
    width: 28px; height: 28px;
    border: 2px solid #D0D4DE; border-top-color: #4549E8;
    border-radius: 50%; animation: cpspin 0.7s linear infinite;
  }
  .cp-loading p, .cp-updating p { font-size: 13px; color: #8888A0; }
  @keyframes cpspin { to { transform: rotate(360deg); } }

  .cp-topbar { background: #FFFFFF; border-bottom: 1px solid #D8DAE4; position: sticky; top: 0; z-index: 50; }
  .cp-topbar-inner {
    max-width: 1120px; margin: 0 auto; padding: 0 28px; height: 60px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
  }
  .cp-back {
    display: flex; align-items: center; gap: 7px;
    font-size: 13px; font-weight: 500; color: #8888A0;
    background: none; border: none; cursor: pointer;
    font-family: 'Plus Jakarta Sans', sans-serif;
    padding: 6px 0; white-space: nowrap; flex-shrink: 0; transition: color 0.15s;
  }
  .cp-back:hover { color: #0D0D1C; }
  .cp-back:hover svg { transform: translateX(-3px); }
  .cp-back svg { transition: transform 0.15s; flex-shrink: 0; }
  .cp-topbar-spacer { width: 160px; flex-shrink: 0; }

  .si-wrap { display: flex; align-items: center; overflow: hidden; flex: 1; justify-content: center; }
  .si-item { display: flex; align-items: center; flex-shrink: 1; min-width: 0; }
  .si-step { display: flex; align-items: center; gap: 7px; white-space: nowrap; flex-shrink: 0; }
  .si-num {
    width: 22px; height: 22px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; flex-shrink: 0;
  }
  .si-done   .si-num { background: #16A34A; color: #fff; }
  .si-active .si-num { background: #4549E8; color: #fff; }
  .si-idle   .si-num { background: #E8EAF0; color: #A0A4B8; border: 1.5px solid #D0D4DE; }
  .si-label { font-size: 12.5px; font-weight: 600; }
  .si-active .si-label { color: #0D0D1C; }
  .si-done   .si-label { color: #16A34A; }
  .si-idle   .si-label { color: #B0B4C8; }
  .si-line { height: 1px; background: #D0D4DE; flex: 1; min-width: 12px; max-width: 48px; margin: 0 8px; flex-shrink: 1; }

  .cp-body { max-width: 1120px; margin: 0 auto; padding: 36px 28px 80px; }
  .cp-grid { display: grid; grid-template-columns: 1fr 328px; gap: 28px; align-items: start; }

  .cp-step-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px; }
  .cp-step-num-badge {
    width: 36px; height: 36px; border-radius: 10px;
    background: #4549E8; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; font-weight: 800; flex-shrink: 0; margin-top: 2px;
  }
  .cp-step-title { font-size: 20px; font-weight: 700; color: #0D0D1C; line-height: 1.2; }
  .cp-step-sub   { font-size: 13.5px; color: #6A6A84; margin-top: 3px; font-weight: 400; }

  .cp-panel {
    background: #FFFFFF; border: 1px solid #D8DAE4; border-radius: 16px;
    padding: 32px; box-shadow: 0 2px 8px rgba(13,13,28,0.06);
  }

  .cp-pay-meta {
    display: flex; align-items: center; justify-content: space-between;
    padding-bottom: 20px; margin-bottom: 20px; border-bottom: 1px solid #ECEEF3;
  }
  .cp-secure-pill {
    display: inline-flex; align-items: center; gap: 6px;
    background: #EDFDF5; border: 1px solid #BBF7D0;
    color: #15803D; border-radius: 20px; padding: 4px 11px;
    font-size: 11.5px; font-weight: 700; letter-spacing: 0.02em;
  }
  .cp-pay-provider { font-size: 12px; color: #B0B4C8; font-weight: 500; }

  .cp-amount-recap {
    display: flex; align-items: center; justify-content: space-between;
    background: #F4F4FA; border: 1px solid #E0E2EE;
    border-radius: 10px; padding: 14px 18px;
    margin-bottom: 24px;
  }
  .cp-amount-recap span { font-size: 13px; font-weight: 600; color: #6A6A84; }
  .cp-amount-recap strong {
    font-size: 18px; font-weight: 800; color: #0D0D1C;
    font-family: 'JetBrains Mono', monospace;
  }

  .cp-confirm { text-align: center; padding: 48px 32px; }
  .cp-confirm-icon {
    width: 64px; height: 64px; border-radius: 50%;
    background: #EDFDF5; border: 2px solid #BBF7D0;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 20px; color: #16A34A;
  }
  .cp-confirm-title { font-size: 22px; font-weight: 800; color: #0D0D1C; margin-bottom: 12px; }
  .cp-confirm-text  { font-size: 14px; color: #6A6A84; line-height: 1.6; max-width: 380px; margin: 0 auto 28px; }
  .cp-confirm-btn {
    display: inline-flex; align-items: center;
    background: #0D0D1C; border: none; border-radius: 8px;
    padding: 12px 24px; font-size: 14px; font-weight: 600;
    color: #fff; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif;
    transition: background 0.15s;
  }
  .cp-confirm-btn:hover { background: #22223A; }

  .os-card {
    background: #FFFFFF; border: 1px solid #D8DAE4; border-radius: 16px;
    overflow: hidden; box-shadow: 0 2px 8px rgba(13,13,28,0.06);
  }
  .os-head {
    padding: 18px 22px; border-bottom: 1px solid #ECEEF3;
    display: flex; align-items: center; justify-content: space-between;
  }
  .os-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #0D0D1C; }
  .os-ref   { font-size: 11.5px; font-family: 'JetBrains Mono', monospace; color: #C0C4D8; font-weight: 400; }

  .os-items { padding: 6px 0; }
  .os-item {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 11px 22px; gap: 12px; border-bottom: 1px solid #F4F4F8;
  }
  .os-item:last-child { border-bottom: none; }
  .os-item-l { display: flex; align-items: flex-start; gap: 9px; flex: 1; min-width: 0; }
  .os-qty {
    min-width: 22px; height: 22px; padding: 0 5px;
    background: #F0F2F8; border: 1px solid #E0E2EC; border-radius: 6px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 10.5px; font-weight: 700; color: #6A6A84;
    font-family: 'JetBrains Mono', monospace;
  }
  .os-name  { font-size: 13px; color: #3A3A54; font-weight: 500; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .os-price { font-size: 13px; font-family: 'JetBrains Mono', monospace; color: #6A6A84; flex-shrink: 0; white-space: nowrap; font-weight: 400; }

  .os-totals { border-top: 1px solid #ECEEF3; }
  .os-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 11px 22px; font-size: 13px; border-bottom: 1px solid #F4F4F8;
  }
  .os-row:last-child { border-bottom: none; }
  .os-row span:first-child { display: flex; align-items: center; gap: 7px; color: #8888A0; font-weight: 500; }
  .os-row span:last-child  { color: #8888A0; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; }

  .os-delivery-row span:first-child { flex-wrap: wrap; gap: 6px; }
  .os-delivery-badge {
    font-size: 10.5px !important; font-weight: 700 !important;
    background: #FEF9EC; border: 1px solid #FDE68A;
    color: #B45309 !important; border-radius: 20px;
    padding: 2px 8px; font-family: 'Plus Jakarta Sans', sans-serif !important;
  }
  .os-zone-pill {
    font-size: 10px; font-weight: 700;
    background: #EEF0FB; border: 1px solid #D0D4F0;
    color: #4549E8; border-radius: 20px; padding: 2px 8px;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }

  .os-grand {
    display: flex; justify-content: space-between; align-items: center;
    padding: 16px 22px; background: #F4F4FA; border-top: 1px solid #E0E2EC;
  }
  .os-grand span   { font-size: 13px; font-weight: 600; color: #4A4A64; }
  .os-grand strong { font-size: 17px; font-weight: 800; color: #0D0D1C; font-family: 'JetBrains Mono', monospace; }

  .os-trust { padding: 15px 22px; border-top: 1px solid #ECEEF3; display: flex; flex-direction: column; gap: 9px; }
  .os-trust-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #A0A4B8; font-weight: 500; }
  .os-trust-row svg { flex-shrink: 0; color: #C0C4D8; }

  .cp-aside { position: sticky; top: 80px; }

  @media (max-width: 880px) {
    .cp-grid { grid-template-columns: 1fr; }
    .cp-aside { position: static; order: -1; }
    .cp-body  { padding: 24px 20px 60px; }
    .cp-panel { padding: 24px 20px; }
  }
  @media (max-width: 540px) {
    .si-label { display: none; }
    .si-line { max-width: 32px; min-width: 8px; margin: 0 5px; }
    .cp-topbar-spacer { display: none; }
    .cp-topbar-inner { padding: 0 16px; }
    .cp-body  { padding: 20px 16px 60px; }
    .cp-panel { padding: 20px 16px; }
    .cp-step-header { gap: 10px; }
    .cp-step-title  { font-size: 17px; }
    .cp-step-num-badge { width: 30px; height: 30px; font-size: 13px; }
  }
`

const ACADEMY_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Orbitron:wght@700;800&family=Space+Mono:wght@400;700&display=swap');

  :root {
    --cpa-band: #8B5CF6;
    --cpa-accent: #8B5CF6;
    --cpa-accent-soft: rgba(139, 92, 246, 0.12);
  }

  .cpa-root {
    width: 100%;
    min-height: 100vh;
    min-height: 100dvh;
    background: #F6F6FA;
    display: flex; flex-direction: column;
    padding-top: 64px;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    color: #101014; -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* ───────────────────────────────────────────
     HEADER
     ─────────────────────────────────────────── */
  .cpa-header {
    position: fixed; top: 0; left: 0; right: 0;
    z-index: 100;
    background: rgba(255, 255, 255, 0);
    backdrop-filter: blur(0px);
    -webkit-backdrop-filter: blur(0px);
    transition:
      background-color 0.35s ease,
      backdrop-filter 0.35s ease,
      -webkit-backdrop-filter 0.35s ease,
      box-shadow 0.35s ease;
    padding-top: env(safe-area-inset-top, 0px);
  }

  .cpa-header.is-open,
  .cpa-header.is-scrolled {
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 1px 0 rgba(16,16,20,0.02);
  }

  .cpa-header::after {
    content: '';
    position: absolute;
    left: 0; right: 0; bottom: 0;
    height: 1px;
    background: rgba(16, 16, 20, 0.06);
    pointer-events: none;
    transition: background 0.35s ease;
  }
  .cpa-header.is-open::after,
  .cpa-header.is-scrolled::after {
    background: rgba(16, 16, 20, 0.10);
  }

  .cpa-header-inner {
    max-width: 1120px;
    margin: 0 auto;
    height: 64px;
    padding: 0 24px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 16px;
  }

  .cpa-brand {
    display: flex; align-items: center; gap: 9px;
    user-select: none; line-height: 1;
  }

  /* Badge compte vérifié */
  .cpa-verified {
    width: 18px; height: 18px;
    border-radius: 50%;
    background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
    color: #FFFFFF;
    display: inline-flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(76, 42, 192, 0.32);
  }

  .cpa-brand-main {
    font-family: 'Orbitron', monospace;
    font-size: 16px; font-weight: 800;
    text-transform: uppercase; letter-spacing: 0.1em;
    background: linear-gradient(135deg, #101014 0%, #3A3A54 60%, #6A6A84 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .cpa-brand-sub {
    font-family: 'Space Mono', monospace;
    font-size: 10.5px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.14em;
    color: #FFFFFF;
    padding: 5px 9px;
    background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
    box-shadow: 0 4px 12px rgba(76, 42, 192, 0.28);
  }

  .cpa-burger {
    width: 32px; height: 32px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    background: transparent; border: none; cursor: pointer;
  }
  .cpa-burger-lines { position: relative; width: 19px; height: 13px; }
  .cpa-burger-line {
    position: absolute; left: 0; width: 100%; height: 2px;
    background: #101014; border-radius: 1px;
    transition: transform 0.4s cubic-bezier(0.65, 0, 0.35, 1),
                top 0.4s cubic-bezier(0.65, 0, 0.35, 1),
                opacity 0.25s ease;
  }
  .cpa-burger-line-1 { top: 0; }
  .cpa-burger-line-2 { top: 5.5px; }
  .cpa-burger-line-3 { top: 11px; }
  .cpa-burger.is-open .cpa-burger-line-1 { top: 5.5px; transform: rotate(45deg); }
  .cpa-burger.is-open .cpa-burger-line-2 { opacity: 0; transform: scaleX(0); }
  .cpa-burger.is-open .cpa-burger-line-3 { top: 5.5px; transform: rotate(-45deg); }

  /* ───────────────────────────────────────────
     MENU PANNEAU
     ─────────────────────────────────────────── */
  .cpa-menu-panel {
    position: fixed; left: 0; right: 0; bottom: 0;
    overflow-y: auto;
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid #ECEAF3;
    transform: translateY(-12px);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                opacity 0.3s ease,
                visibility 0s linear 0.4s;
    z-index: 95;
  }
  .cpa-menu-panel.open {
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                opacity 0.3s ease;
  }
  .cpa-menu-list {
    display: flex; flex-direction: column;
    padding: 10px 18px 18px;
    max-width: 1200px; margin: 0 auto; width: 100%;
  }
  .cpa-menu-item {
    display: flex; align-items: center; gap: 13px;
    width: 100%; padding: 13px 6px;
    background: transparent; border: none;
    border-bottom: 1px solid #F0EEF7;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14.5px; font-weight: 500;
    color: #6B6975;
    text-align: left; cursor: pointer;
    opacity: 0; transform: translateY(-6px);
    transition: opacity 0.35s ease, transform 0.35s ease,
                color 0.15s ease, background 0.15s ease;
  }
  .cpa-menu-item:last-child { border-bottom: none; }
  .cpa-menu-item:hover { color: #4A2FC0; background: rgba(124, 77, 234, 0.05); }
  .cpa-menu-panel.open .cpa-menu-item { opacity: 1; transform: translateY(0); }
  .cpa-menu-item-icon {
    display: flex; align-items: center; justify-content: center;
    width: 20px; flex-shrink: 0; opacity: 0.6; color: #4A2FC0;
  }
  .cpa-menu-item:hover .cpa-menu-item-icon { opacity: 1; }

  .cpa-menu-overlay {
    position: fixed; inset: 0; z-index: 90;
    background: rgba(16, 16, 20, 0.18);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    animation: cpaOverlayIn 0.25s ease both;
  }
  @keyframes cpaOverlayIn { from { opacity: 0; } to { opacity: 1; } }

  /* ───────────────────────────────────────────
     CORPS
     ─────────────────────────────────────────── */
  .cpa-body {
    flex: 1;
    display: flex; align-items: flex-start; justify-content: center;
    padding: 24px 20px 220px;
  }

  .cpa-card {
    width: 100%; max-width: 400px;
    display: flex; flex-direction: column; align-items: center;
    text-align: center;
    background: #FFFFFF;
    border: 1px solid #E7E5F0;
    border-radius: 16px;
    padding: 0 32px 32px;
    box-shadow: 0 1px 2px rgba(16,16,20,0.04), 0 20px 44px -24px rgba(76,42,158,0.22);
    overflow: hidden;
  }

  /* ═══════════════════════════════════════════
     HERO
     ═══════════════════════════════════════════ */
  .cpa-hero {
    position: relative;
    width: calc(100% + 64px);
    margin-left: -32px;
    margin-right: -32px;
    padding: 36px 32px 22px;
    display: flex; flex-direction: column; align-items: center;
    text-align: center;
  }
  .cpa-hero::before {
    content: '';
    position: absolute;
    left: 0; right: 0;
    top: calc(36px + 82px);
    bottom: 0;
    background: var(--cpa-band);
    pointer-events: none;
    z-index: 0;
  }
  .cpa-hero--skeleton::before { display: none; }

  .cpa-hero > * {
    position: relative;
    z-index: 1;
  }
  .cpa-hero + .cpa-rule { margin-top: 0; }

  .cpa-book-wrap {
    perspective: 900px;
    margin-bottom: 24px;
  }
  .cpa-book {
    position: relative;
    width: 118px; height: 164px;
    transform-style: preserve-3d;
    transform: rotateY(-20deg);
    filter: drop-shadow(0 18px 26px rgba(30, 10, 80, 0.45));
  }
  .cpa-book-cover {
    position: absolute; inset: 0;
    border-radius: 2px 5px 5px 2px;
    background-size: cover; background-position: center 20%;
    box-shadow: inset 0 0 0 1px rgba(0,0,0,0.08);
  }
  .cpa-book-cover::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 32%, rgba(0,0,0,0.18) 100%);
  }
  .cpa-book-pages {
    position: absolute; top: 2px; bottom: 2px; right: -6px; width: 6px;
    background: repeating-linear-gradient(to bottom, #F3F1F8 0px, #F3F1F8 1px, #E3E0EC 1px, #E3E0EC 2px);
    transform: rotateY(90deg) translateZ(3px);
    transform-origin: left center;
    border-radius: 0 2px 2px 0;
  }
  .cpa-book-spine {
    position: absolute; top: 0; bottom: 0; left: -6px; width: 6px;
    background: linear-gradient(180deg, #6B3FD6 0%, #3E2A8C 100%);
    transform: rotateY(-90deg) translateZ(-3px);
    transform-origin: right center;
    border-radius: 2px 0 0 2px;
  }

  .cpa-title {
    font-weight: 700;
    font-size: 19px; line-height: 1.3;
    color: #FFFFFF;
    max-width: 320px;
    text-shadow: 0 1px 2px rgba(30, 10, 80, 0.15);
  }
  .cpa-tag {
    font-size: 12.5px;
    color: rgba(255, 255, 255, 0.82);
    margin-top: 6px;
    letter-spacing: 0.01em;
  }

  .cpa-rule { width: 100%; height: 1px; background: #ECEAF3; margin: 22px 0; }

  .cpa-fine {
    font-size: 11.5px; line-height: 1.55; color: #6B6975;
    text-align: left;
    width: 100%;
  }
  .cpa-fine-standalone { margin-top: 12px; text-align: center; }

  /* ═══════════════════════════════════════════
     NOTE DE CONFIANCE (compacte)
     ═══════════════════════════════════════════ */
  .cpa-trust-note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: 100%;
    padding: 10px 12px;
    background: #FAFAFD;
    border: 1px solid #EFEEF6;
    border-radius: 10px;
    margin-bottom: 16px;
    text-align: left;
  }
  .cpa-trust-note svg {
    flex-shrink: 0;
    margin-top: 1px;
    color: var(--cpa-accent);
  }
  .cpa-trust-note p {
    font-size: 11.5px;
    line-height: 1.5;
    color: #6B6975;
    font-weight: 400;
    letter-spacing: 0.005em;
  }
  .cpa-trust-note strong {
    color: #101014;
    font-weight: 700;
  }

  /* ═══════════════════════════════════════════
     FORMULAIRE CANDIDAT
     ═══════════════════════════════════════════ */
  .cpa-form {
    width: 100%;
    display: flex; flex-direction: column;
    gap: 14px;
    text-align: left;
    margin-top: 4px;
  }
  .cpa-field { display: flex; flex-direction: column; gap: 7px; }

  .cpa-label {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 12.5px;
    font-weight: 600;
    color: #3A3A54;
    letter-spacing: 0.01em;
  }
  .cpa-label-hint {
    font-size: 11px;
    font-weight: 500;
    color: #A0A4B8;
    letter-spacing: 0.02em;
  }

  .cpa-input {
    width: 100%;
    background: #FAFBFF;
    border: 1.5px solid #E7E5F0;
    border-radius: 10px;
    padding: 12px 14px;
    font-size: 14.5px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    color: #101014;
    font-weight: 500;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
    -moz-appearance: textfield;
  }
  .cpa-input::-webkit-outer-spin-button,
  .cpa-input::-webkit-inner-spin-button {
    -webkit-appearance: none; margin: 0;
  }
  .cpa-input::placeholder { color: #B8BCCC; font-weight: 400; }
  .cpa-input:hover { border-color: #D4CFE7; }
  .cpa-input:focus {
    border-color: var(--cpa-accent);
    background: #FFFFFF;
    box-shadow: 0 0 0 4px var(--cpa-accent-soft);
  }
  .cpa-input-err { border-color: #EF4444 !important; }
  .cpa-input-err:focus {
    box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.10) !important;
  }
  .cpa-textarea { resize: none; line-height: 1.5; }

  .cpa-error {
    font-size: 12px;
    font-weight: 600;
    color: #DC2626;
    margin-top: 1px;
  }

  /* ═══════════════════════════════════════════
     SELECT CUSTOM
     ═══════════════════════════════════════════ */
  .cpa-sel { position: relative; user-select: none; }

  .cpa-sel-trigger {
    width: 100%; height: 46px;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 0 14px;
    background: #FAFBFF;
    border: 1.5px solid #E7E5F0;
    border-radius: 10px;
    cursor: pointer; text-align: left;
    font-family: 'Plus Jakarta Sans', sans-serif;
    transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  }
  .cpa-sel-trigger:focus { outline: none; }
  .cpa-sel.is-open .cpa-sel-trigger {
    border-color: var(--cpa-accent);
    background: #FFFFFF;
    box-shadow: 0 0 0 4px var(--cpa-accent-soft);
  }
  .cpa-sel.is-error .cpa-sel-trigger { border-color: #EF4444; }

  .cpa-sel-value {
    display: flex; align-items: center; gap: 8px;
    font-size: 14.5px; font-weight: 500; color: #101014;
    flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .cpa-sel-value.is-placeholder { color: #B8BCCC; font-weight: 400; }
  .cpa-sel-flag { font-size: 15px; line-height: 1; flex-shrink: 0; }

  .cpa-sel-arrow {
    color: #A0A4B8; display: flex; align-items: center; flex-shrink: 0;
    transition: transform 0.2s ease;
  }
  .cpa-sel-arrow.is-up { transform: rotate(180deg); }

  .cpa-sel-dropdown {
    position: absolute; top: calc(100% + 6px); left: 0; right: 0;
    background: #FFFFFF;
    border: 1.5px solid #E7E5F0;
    border-radius: 12px;
    box-shadow: 0 12px 40px rgba(16,16,20,0.12), 0 2px 8px rgba(16,16,20,0.06);
    z-index: 120; overflow: hidden;
    animation: cpaSelIn 0.16s ease;
  }
  @keyframes cpaSelIn {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .cpa-sel-list {
    padding: 5px; max-height: 240px; overflow-y: auto;
    scrollbar-width: thin; scrollbar-color: #D4CFE7 transparent;
  }
  .cpa-sel-list::-webkit-scrollbar { width: 3px; }
  .cpa-sel-list::-webkit-scrollbar-thumb { background: #D4CFE7; border-radius: 4px; }

  .cpa-sel-option {
    width: 100%; display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border: none; background: none;
    border-radius: 8px; cursor: pointer;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14px; font-weight: 500; color: #3A3A54; text-align: left;
    transition: background 0.13s, color 0.13s;
  }
  .cpa-sel-option:hover { background: #F4EFFC; color: #101014; }
  .cpa-sel-option.is-active {
    background: var(--cpa-accent-soft);
    color: var(--cpa-accent);
  }
  .cpa-sel-option-label { flex: 1; }
  .cpa-sel-check {
    margin-left: auto; color: var(--cpa-accent);
    display: flex; align-items: center;
  }

  /* ═══════════════════════════════════════════
     BARRE CTA STICKY
     ═══════════════════════════════════════════ */
  .cpa-cta-bar {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: 80;
    background: #FFFFFF;
    border-top: 1px solid #ECEAF3;
    padding: 14px 20px calc(14px + env(safe-area-inset-bottom, 0px));
    box-shadow: 0 -8px 24px -12px rgba(16, 16, 20, 0.10);
    animation: cpaCtaIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @keyframes cpaCtaIn {
    from { transform: translateY(100%); }
    to   { transform: translateY(0); }
  }

  .cpa-cta-bar-inner {
    max-width: 400px;
    margin: 0 auto;
    display: flex; flex-direction: column;
    gap: 10px;
  }

  .cpa-row {
    display: flex; align-items: center; justify-content: space-between;
    width: 100%; font-size: 13px; color: #6B6975;
  }
  .cpa-row-price {
    align-items: flex-end;
    gap: 12px;
  }
  .cpa-row-price-label { font-weight: 500; padding-bottom: 2px; }

  .cpa-price-values {
    display: inline-flex;
    align-items: baseline;
    gap: 9px;
  }
  .cpa-price-old {
    font-size: 12.5px;
    font-weight: 500;
    color: #B4B2C2;
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: #C4C2D2;
    letter-spacing: -0.01em;
  }
  .cpa-price-now {
    font-size: 18px;
    font-weight: 800;
    color: #101014;
    letter-spacing: -0.02em;
  }

  .cpa-pay-slot { width: 100%; }

  .cpa-pay-placeholder {
    width: 100%;
    height: 44px;
    padding: 0 18px;
    border: none;
    border-radius: 6px;
    background: linear-gradient(180deg, #1B1B2E 0%, #0D0D1C 100%);
    color: #FFFFFF;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.005em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      inset 0 -1px 0 rgba(0, 0, 0, 0.20),
      0 1px 2px rgba(13, 13, 28, 0.10),
      0 6px 20px -8px rgba(13, 13, 28, 0.35);
    transition: transform 0.08s ease, box-shadow 0.18s ease;
  }
  .cpa-pay-placeholder:hover {
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.10),
      inset 0 -1px 0 rgba(0, 0, 0, 0.22),
      0 2px 4px rgba(13, 13, 28, 0.12),
      0 10px 28px -10px rgba(13, 13, 28, 0.45);
  }
  .cpa-pay-placeholder:active {
    transform: translateY(0) scale(0.995);
  }
  .cpa-pay-placeholder:focus-visible {
    outline: none;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.10),
      0 0 0 3px rgba(139, 92, 246, 0.35),
      0 6px 20px -8px rgba(13, 13, 28, 0.35);
  }

  .cpa-trust {
    font-size: 11px; color: #9997A3;
    text-align: center;
    letter-spacing: 0.01em;
  }

  .cpa-btn {
    width: 100%; padding: 13px 0; margin-top: 4px;
    background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
    color: #fff; border: none; border-radius: 10px;
    font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700;
    cursor: pointer; box-shadow: 0 10px 24px -10px rgba(76,42,158,0.55);
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .cpa-btn:hover { transform: translateY(-1px); box-shadow: 0 14px 30px -10px rgba(76,42,158,0.65); }
  .cpa-btn:active { transform: scale(0.99); }

  .cpa-check {
    width: 48px; height: 48px; border-radius: 50%;
    background: linear-gradient(135deg, #7C4DEA 0%, #4A2FC0 100%);
    color: #fff; margin-bottom: 20px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 12px 26px -10px rgba(76,42,158,0.55);
  }

  .cpa-bone {
    background: linear-gradient(90deg, #EEEDF6 0px, #F7F6FB 120px, #EEEDF6 240px);
    background-size: 480px 100%;
    animation: cpaShimmer 1.4s ease-in-out infinite;
  }
  @keyframes cpaShimmer {
    0%   { background-position: -240px 0; }
    100% { background-position: 240px 0; }
  }
  .cpa-book-sk { width: 118px; height: 164px; border-radius: 5px; }
  .cpa-sk-title { width: 210px; height: 20px; border-radius: 4px; margin: 4px 0 8px; }
  .cpa-sk-tag   { width: 120px; height: 11px; border-radius: 3px; }
  .cpa-sk-fine  { width: 100%; height: 44px; border-radius: 4px; }

  /* ═══════════════════════════════════════════
     MOBILE
     ═══════════════════════════════════════════ */
  @media (max-width: 640px) {
    .cpa-root {
      padding-top: calc(56px + env(safe-area-inset-top, 0px));
      background: #FFFFFF;
    }

    .cpa-header-inner { height: 56px; padding: 0 16px; }

    .cpa-verified { width: 16px; height: 16px; }
    .cpa-brand-main { font-size: 15px; }
    .cpa-brand-sub  { font-size: 9px; padding: 3px 7px; }

    .cpa-body {
      padding: 20px 16px 240px;
    }

    .cpa-card {
      max-width: 100%;
      border: none;
      border-radius: 0;
      box-shadow: none;
      padding: 0 22px 28px;
    }

    .cpa-hero {
      width: calc(100% + 44px);
      margin-left: -22px;
      margin-right: -22px;
      padding: 28px 22px 24px;
    }
    .cpa-hero::before {
      top: calc(28px + 97px);
    }

    .cpa-book-wrap { margin-bottom: 28px; }
    .cpa-book { width: 140px; height: 194px; }

    .cpa-title { font-size: 21px; max-width: 100%; }

    .cpa-rule { margin: 26px 0; }
    .cpa-hero + .cpa-rule { margin-top: 0; }

    .cpa-fine { font-size: 12px; }

    .cpa-trust-note {
      padding: 10px 12px;
      margin-bottom: 18px;
    }
    .cpa-trust-note p { font-size: 11.5px; }

    .cpa-row-price {
      align-items: flex-end;
      gap: 12px;
    }
    .cpa-row-price-label {
      font-size: 13px;
      padding-bottom: 2px;
    }
    .cpa-price-values {
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
    }
    .cpa-price-old {
      font-size: 12px;
      color: #DC2626;
      text-decoration-color: #DC2626;
    }
    .cpa-price-now { font-size: 19px; }

    .cpa-cta-bar {
      padding: 14px 16px calc(14px + env(safe-area-inset-bottom, 0px));
    }

    .cpa-book-sk { width: 140px; height: 194px; }
    .cpa-sk-title { width: 240px; height: 22px; }
  }
`