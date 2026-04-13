// features/ecommerce/components/Checkout/CheckoutPage.jsx
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuthContext } from '../../../../shared/contexts/AuthContext'
import { useProducts } from '../../hooks/useProducts'
import CheckoutForm from './CheckoutForm'
import FeexPayWidget from './FeexPayWidget'

/* ─────────────────────────────────────────────
   STEP INDICATOR
───────────────────────────────────────────── */
function StepIndicator({ current }) {
  const steps = [
    { n: 1, label: 'Livraison' },
    { n: 2, label: 'Paiement'  },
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
                  ? <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>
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

/* ─────────────────────────────────────────────
   ORDER SUMMARY SIDEBAR
───────────────────────────────────────────── */
function OrderSummary({ order }) {
  if (!order) return null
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
            <span className="os-price">
              {(item.prix_unitaire * item.quantite).toLocaleString()} FCFA
            </span>
          </div>
        ))}
      </div>

      <div className="os-totals">
        <div className="os-row">
          <span>Sous-total</span>
          <span>{order.total?.toLocaleString()} FCFA</span>
        </div>
        <div className="os-row os-delivery">
          <span>Livraison</span>
          <span className="os-delivery-badge">À la livraison</span>
        </div>
        <div className="os-grand">
          <span>Total articles</span>
          <strong>{order.total?.toLocaleString()} FCFA</strong>
        </div>
      </div>

      <div className="os-trust">
        <div className="os-trust-row">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>Paiement 100 % sécurisé</span>
        </div>
        <div className="os-trust-row">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M5 12l5 5L20 7"/>
          </svg>
          <span>Confirmation par SMS</span>
        </div>
        <div className="os-trust-row">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
          </svg>
          <span>Livraison 24 – 48h à Cotonou</span>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   PAGE
───────────────────────────────────────────── */
export default function CheckoutPage() {
  const { orderId } = useParams()
  const navigate    = useNavigate()
  const { user }    = useAuthContext()
  const { orders, loadUserOrders, loading: ordersLoading } = useProducts()

  const [order,           setOrder]           = useState(null)
  const [shippingAddress, setShippingAddress] = useState(null)
  const [step,            setStep]            = useState(1)   // 1 | 2 | 3

  const contentRef = useRef(null)

  useEffect(() => { if (orderId && user) loadUserOrders() }, [orderId, user])

  useEffect(() => {
    if (orders.length && orderId) {
      const found = orders.find(o => o.id === orderId)
      found ? setOrder(found) : navigate('/boutique')
    }
  }, [orders, orderId])

  // Auto-scroll au changement d'étape
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [step])

  const handleDeliverySubmit = (addressData) => {
    setShippingAddress(addressData)
    setStep(2)
  }

  /* ── Loading ── */
  if (ordersLoading || !order) {
    return (
      <div className="cp-loading">
        <style>{GLOBAL_CSS}</style>
        <span className="cp-spinner-ring" />
        <p>Chargement…</p>
      </div>
    )
  }

  const stepTitles = {
    1: { title: 'Adresse de livraison', sub: 'Où souhaitez-vous être livré ?' },
    2: { title: 'Paiement Mobile Money', sub: 'Confirmez le paiement depuis votre téléphone' },
    3: { title: 'Commande confirmée', sub: 'Merci, votre commande a bien été enregistrée' },
  }

  return (
    <div className="cp-root">
      <style>{GLOBAL_CSS}</style>

      {/* ── Topbar ── */}
      <header className="cp-topbar">
        <div className="cp-topbar-inner">
          <button className="cp-back" onClick={() => step > 1 ? setStep(s => s - 1) : navigate(-1)}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            {step > 1 ? 'Étape précédente' : 'Retour'}
          </button>

          <StepIndicator current={step} />

          <div className="cp-topbar-spacer" />
        </div>
      </header>

      {/* ── Body ── */}
      <div className="cp-body">
        <div className="cp-grid">

          {/* Left — form area */}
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
                <div className="cp-pay-meta">
                  <span className="cp-secure-pill">
                    <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    Sécurisé
                  </span>
                  <span className="cp-pay-provider">Propulsé par FeexPay</span>
                </div>
                <FeexPayWidget
                  amount={order.total}
                  description={`Commande ${order.numero_commande || order.id.slice(0, 8)}`}
                  orderId={order.id}
                  customerInfo={{
                    fullName: shippingAddress?.nom_complet,
                    email:    user?.email,
                    phone:    shippingAddress?.telephone,
                  }}
                  onSuccess={() => setStep(3)}
                />
              </div>
            )}

            {step === 3 && (
              <div className="cp-panel cp-confirm">
                <div className="cp-confirm-icon">
                  <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M5 12l5 5L20 7"/>
                  </svg>
                </div>
                <h2 className="cp-confirm-title">Commande reçue</h2>
                <p className="cp-confirm-text">
                  Un SMS de confirmation a été envoyé au <strong>{shippingAddress?.telephone}</strong>.
                  Notre équipe vous contactera pour organiser la livraison.
                </p>
                <button className="cp-confirm-btn" onClick={() => navigate('/boutique')}>
                  Retour à la boutique
                </button>
              </div>
            )}
          </div>

          {/* Right — sticky summary */}
          <aside className="cp-aside">
            <OrderSummary order={order} />
          </aside>

        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   STYLES
───────────────────────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html, body {
    overflow-x: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }

  /* ── Root ── */
  .cp-root {
    min-height: 100vh;
    background: #ECEEF3;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    color: #0D0D1C;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* ── Loading ── */
  .cp-loading {
    min-height: 100vh; background: #ECEEF3;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 16px;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }
  .cp-spinner-ring {
    width: 28px; height: 28px;
    border: 2px solid #D0D4DE; border-top-color: #4549E8;
    border-radius: 50%; animation: cpspin 0.7s linear infinite;
  }
  .cp-loading p { font-size: 13px; color: #8888A0; }
  @keyframes cpspin { to { transform: rotate(360deg); } }

  /* ── Topbar ── */
  .cp-topbar {
    background: #FFFFFF;
    border-bottom: 1px solid #D8DAE4;
    position: sticky; top: 0; z-index: 50;
  }
  .cp-topbar-inner {
    max-width: 1120px; margin: 0 auto;
    padding: 0 28px; height: 60px;
    display: flex; align-items: center;
    justify-content: space-between; gap: 16px;
  }
  .cp-back {
    display: flex; align-items: center; gap: 7px;
    font-size: 13px; font-weight: 500; color: #8888A0;
    background: none; border: none; cursor: pointer;
    font-family: 'Plus Jakarta Sans', sans-serif;
    padding: 6px 0; white-space: nowrap; flex-shrink: 0;
    transition: color 0.15s;
  }
  .cp-back:hover { color: #0D0D1C; }
  .cp-back:hover svg { transform: translateX(-3px); }
  .cp-back svg { transition: transform 0.15s; flex-shrink: 0; }
  .cp-topbar-spacer { width: 160px; flex-shrink: 0; }

  /* ── Step Indicator ── */
  .si-wrap {
    display: flex; align-items: center; gap: 0;
    overflow: hidden; flex: 1; justify-content: center;
  }
  .si-item {
    display: flex; align-items: center;
    flex-shrink: 1; min-width: 0;
  }
  .si-step {
    display: flex; align-items: center; gap: 7px;
    white-space: nowrap; flex-shrink: 0;
  }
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

  .si-line {
    height: 1px; background: #D0D4DE;
    flex: 1; min-width: 12px; max-width: 48px;
    margin: 0 8px; flex-shrink: 1;
  }

  @media (max-width: 540px) {
    .si-label { display: none; }
    .si-line { max-width: 32px; min-width: 8px; margin: 0 5px; }
    .cp-topbar-spacer { display: none; }
    .cp-topbar-inner { padding: 0 16px; }
  }

  /* ── Body ── */
  .cp-body { max-width: 1120px; margin: 0 auto; padding: 36px 28px 80px; }
  .cp-grid {
    display: grid;
    grid-template-columns: 1fr 328px;
    gap: 28px; align-items: start;
  }

  /* ── Step header ── */
  .cp-step-header {
    display: flex; align-items: flex-start; gap: 14px;
    margin-bottom: 20px;
  }
  .cp-step-num-badge {
    width: 36px; height: 36px; border-radius: 10px;
    background: #4549E8; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; font-weight: 800; flex-shrink: 0;
    margin-top: 2px;
  }
  .cp-step-title { font-size: 20px; font-weight: 700; color: #0D0D1C; line-height: 1.2; }
  .cp-step-sub   { font-size: 13.5px; color: #6A6A84; margin-top: 3px; font-weight: 400; }

  /* ── Panel (white card) ── */
  .cp-panel {
    background: #FFFFFF;
    border: 1px solid #D8DAE4;
    border-radius: 16px;
    padding: 32px;
    box-shadow: 0 2px 8px rgba(13,13,28,0.06);
  }

  /* ── Payment meta ── */
  .cp-pay-meta {
    display: flex; align-items: center; justify-content: space-between;
    padding-bottom: 20px; margin-bottom: 24px;
    border-bottom: 1px solid #ECEEF3;
  }
  .cp-secure-pill {
    display: inline-flex; align-items: center; gap: 6px;
    background: #EDFDF5; border: 1px solid #BBF7D0;
    color: #15803D; border-radius: 20px;
    padding: 4px 11px; font-size: 11.5px; font-weight: 700;
    letter-spacing: 0.02em;
  }
  .cp-pay-provider { font-size: 12px; color: #B0B4C8; font-weight: 500; }

  /* ── Confirmation ── */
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

  /* ── Order Summary Card ── */
  .os-card {
    background: #FFFFFF;
    border: 1px solid #D8DAE4;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(13,13,28,0.06);
  }
  .os-head {
    padding: 18px 22px;
    border-bottom: 1px solid #ECEEF3;
    display: flex; align-items: center; justify-content: space-between;
  }
  .os-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #0D0D1C; }
  .os-ref   { font-size: 11.5px; font-family: 'JetBrains Mono', monospace; color: #C0C4D8; font-weight: 400; }

  .os-items { padding: 6px 0; }
  .os-item {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: 11px 22px; gap: 12px;
    border-bottom: 1px solid #F4F4F8;
  }
  .os-item:last-child { border-bottom: none; }
  .os-item-l { display: flex; align-items: flex-start; gap: 9px; flex: 1; min-width: 0; }
  .os-qty {
    min-width: 22px; height: 22px; padding: 0 5px;
    background: #F0F2F8; border: 1px solid #E0E2EC;
    border-radius: 6px; flex-shrink: 0;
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
  .os-row span:first-child { color: #8888A0; font-weight: 500; }
  .os-row span:last-child  { color: #8888A0; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; }

  .os-delivery-badge {
    font-size: 11px !important; font-weight: 700 !important;
    background: #FEF9EC; border: 1px solid #FDE68A;
    color: #B45309 !important; border-radius: 20px;
    padding: 3px 9px; font-family: 'Plus Jakarta Sans', sans-serif !important;
    letter-spacing: 0.01em;
  }
  .os-grand {
    display: flex; justify-content: space-between; align-items: center;
    padding: 16px 22px; background: #F4F4FA;
    border-top: 1px solid #E0E2EC;
  }
  .os-grand span  { font-size: 13px; font-weight: 600; color: #4A4A64; }
  .os-grand strong { font-size: 17px; font-weight: 800; color: #0D0D1C; font-family: 'JetBrains Mono', monospace; }

  .os-trust {
    padding: 15px 22px; border-top: 1px solid #ECEEF3;
    display: flex; flex-direction: column; gap: 9px;
  }
  .os-trust-row {
    display: flex; align-items: center; gap: 8px;
    font-size: 12px; color: #A0A4B8; font-weight: 500;
  }
  .os-trust-row svg { flex-shrink: 0; color: #C0C4D8; }

  /* ── Aside ── */
  .cp-aside { position: sticky; top: 80px; }

  /* ── Responsive ── */
  @media (max-width: 880px) {
    .cp-grid { grid-template-columns: 1fr; }
    .cp-aside { position: static; order: -1; }
    .cp-body  { padding: 24px 20px 60px; }
    .cp-panel { padding: 24px 20px; }
  }
  @media (max-width: 540px) {
    .cp-body  { padding: 20px 16px 60px; }
    .cp-panel { padding: 20px 16px; }
    .cp-step-header { gap: 10px; }
    .cp-step-title  { font-size: 17px; }
    .cp-step-num-badge { width: 30px; height: 30px; font-size: 13px; }
  }
`