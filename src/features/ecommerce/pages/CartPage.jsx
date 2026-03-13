// ========== CART PAGE — MOBILE OPTIMIZED ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'

// ─── Sub-components ───────────────────────────────────────────────────────────

const EmptyCart = () => {
  const navigate = useNavigate()
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '72px 24px', gap: 20, textAlign: 'center',
      flex: 1,
    }}>
      <div style={{
        width: 80, height: 80,
        background: 'rgba(108,63,200,0.08)',
        border: '1px solid rgba(108,63,200,0.15)',
        borderRadius: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(108,63,200,0.5)" strokeWidth="1.5">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
        </svg>
      </div>
      <div>
        <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>
          Panier vide
        </p>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.3)', fontWeight: 300, lineHeight: 1.6, maxWidth: 220 }}>
          Ajoutez des produits depuis la boutique pour commencer.
        </p>
      </div>
      <button
        onClick={() => navigate('/boutique')}
        style={{
          marginTop: 8,
          padding: '14px 28px',
          background: 'linear-gradient(135deg, #6C3FC8, #2B6FE8)',
          border: 'none', borderRadius: 14,
          fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700,
          color: '#fff', cursor: 'pointer',
        }}>
        Explorer la boutique
      </button>
    </div>
  )
}

const ProductIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
)

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const [updating, setUpdating] = useState(false)
  const subtotal = item.prix_unitaire * item.quantite

  const handleUpdate = async (newQ) => {
    if (newQ === item.quantite || updating) return
    setUpdating(true)
    try { await onUpdateQuantity(item.product_id, newQ) }
    finally { setUpdating(false) }
  }

  const handleRemove = async () => {
    setUpdating(true)
    try { await onRemove(item.product_id) }
    finally { setUpdating(false) }
  }

  return (
    <div style={{
      display: 'flex', gap: 14,
      padding: '16px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      opacity: updating ? 0.45 : 1,
      pointerEvents: updating ? 'none' : 'auto',
      transition: 'opacity 0.2s',
    }}>
      {/* Thumb */}
      <div style={{
        width: 60, height: 60, flexShrink: 0,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 14, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {item.product?.image_principale
          ? <img src={item.product.image_principale} alt={item.product.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <ProductIcon />
        }
      </div>

      {/* Right block */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Name + remove */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <p style={{
            fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 600,
            color: 'rgba(255,255,255,0.9)', lineHeight: 1.3,
            overflow: 'hidden', display: '-webkit-box',
            WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          }}>
            {item.product?.nom || 'Produit'}
          </p>
          <button onClick={handleRemove} style={{
            flexShrink: 0, width: 30, height: 30,
            background: 'rgba(239,68,68,0.07)',
            border: '1px solid rgba(239,68,68,0.12)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'rgba(239,68,68,0.55)', cursor: 'pointer',
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Price + stepper row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
            {item.prix_unitaire?.toLocaleString()} FCFA / u.
          </p>

          {/* Stepper */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              onClick={() => handleUpdate(item.quantite - 1)}
              disabled={item.quantite <= 1}
              style={{
                width: 32, height: 32,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px 0 0 10px',
                color: item.quantite > 1 ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.15)',
                cursor: item.quantite > 1 ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 300,
              }}>−</button>
            <div style={{
              width: 38, height: 32,
              background: 'rgba(255,255,255,0.03)',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'DM Mono, monospace', fontSize: 14, fontWeight: 500, color: '#fff',
            }}>{item.quantite}</div>
            <button
              onClick={() => handleUpdate(item.quantite + 1)}
              style={{
                width: 32, height: 32,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '0 10px 10px 0',
                color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 300,
              }}>+</button>
          </div>

          {/* Subtotal */}
          <div style={{ textAlign: 'right', minWidth: 72 }}>
            <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 14, fontWeight: 500, color: '#fff' }}>
              {subtotal.toLocaleString()}
            </p>
            <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.05em' }}>FCFA</p>
          </div>
        </div>
      </div>
    </div>
  )
}

const CouponInput = ({ onApply, appliedCoupon, onRemove }) => {
  const [code, setCode] = useState('')
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)

  const handleApply = async () => {
    if (!code.trim() || applying) return
    setApplying(true)
    setError('')
    const result = await onApply(code)
    if (result?.success === false) setError(result.error || 'Code invalide')
    else { setCode(''); setOpen(false) }
    setApplying(false)
  }

  if (appliedCoupon) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(74,222,128,0.07)',
        border: '1px solid rgba(74,222,128,0.18)',
        borderRadius: 12, padding: '12px 14px',
      }}>
        <div style={{
          width: 28, height: 28, background: 'rgba(74,222,128,0.12)',
          borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2.5">
            <path d="M20 6L9 17l-5-5"/>
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#4ADE80' }}>{appliedCoupon.coupon?.code}</p>
          <p style={{ fontSize: 11, color: 'rgba(74,222,128,0.6)' }}>Code promo appliqué</p>
        </div>
        <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 14, color: '#4ADE80', fontWeight: 500 }}>
          -{appliedCoupon.discount_amount?.toLocaleString()} FCFA
        </p>
        <button onClick={onRemove} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)', cursor: 'pointer', padding: 4 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    )
  }

  return (
    <div>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'none',
            border: '1px dashed rgba(108,63,200,0.3)',
            borderRadius: 12, padding: '11px 16px', width: '100%',
            color: 'rgba(108,63,200,0.7)', cursor: 'pointer',
            fontSize: 13, fontWeight: 500,
          }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 7H4a2 2 0 00-2 2v3l1 1h18l1-1v-3a2 2 0 00-2-2h-3"/>
            <path d="M9 7V4a1 1 0 012 0v3M13 7V4a1 1 0 012 0v3"/>
          </svg>
          J'ai un code promo
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft: 'auto' }}>
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>
      ) : (
        <div style={{
          background: 'rgba(108,63,200,0.06)',
          border: '1px solid rgba(108,63,200,0.18)',
          borderRadius: 12, padding: '14px',
        }}>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginBottom: 10, fontWeight: 400 }}>
            Code promo
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="EX: PROMO20"
              autoFocus
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${error ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 10, padding: '12px 14px',
                fontSize: 14, fontFamily: 'DM Mono, monospace',
                color: '#fff', outline: 'none', letterSpacing: '0.08em',
              }}
              onKeyPress={e => e.key === 'Enter' && handleApply()}
            />
            <button
              onClick={handleApply}
              disabled={!code.trim() || applying}
              style={{
                padding: '12px 18px',
                background: code.trim() ? 'linear-gradient(135deg, #6C3FC8, #2B6FE8)' : 'rgba(255,255,255,0.05)',
                border: 'none', borderRadius: 10,
                color: code.trim() ? '#fff' : 'rgba(255,255,255,0.25)',
                fontSize: 13, fontWeight: 700, fontFamily: 'Syne, sans-serif',
                cursor: code.trim() && !applying ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
              }}>
              {applying ? '...' : 'OK'}
            </button>
          </div>
          {error && <p style={{ fontSize: 11, color: '#ef4444', marginTop: 6 }}>{error}</p>}
          <button onClick={() => setOpen(false)} style={{
            marginTop: 8, background: 'none', border: 'none',
            color: 'rgba(255,255,255,0.2)', fontSize: 11, cursor: 'pointer',
          }}>Annuler</button>
        </div>
      )}
    </div>
  )
}

const ErrorToast = ({ message, onClose }) => (
  <div style={{
    position: 'fixed', bottom: 140, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(239,68,68,0.12)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: 12, padding: '12px 18px',
    display: 'flex', alignItems: 'center', gap: 10,
    zIndex: 50, maxWidth: 340, width: 'calc(100% - 40px)',
    animation: 'slideUp 0.3s ease',
  }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <p style={{ flex: 1, fontSize: 13, color: 'rgba(239,68,68,0.9)', fontWeight: 400 }}>{message}</p>
    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  </div>
)

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CartPageMobile() {
  const navigate = useNavigate()
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState(null)

  const {
    cart,
    cartLoading,
    appliedCoupon,
    updateQuantity,
    removeFromCart,
    checkout,
    applyCoupon,
    removeCoupon,
    getCartSubtotal,
    getCartTotalWithDiscount,
  } = useProducts()

  const subtotal = getCartSubtotal()
  const total = getCartTotalWithDiscount()
  const itemsCount = cart.reduce((s, i) => s + i.quantite, 0)
  const totalMarge = cart.reduce((s, i) => s + (i.marge_unitaire || 0) * i.quantite, 0)

  const handleCheckout = async () => {
    if (checkoutLoading || cart.length === 0) return
    setCheckoutLoading(true)
    setCheckoutError(null)
    const result = await checkout()
    setCheckoutLoading(false)
    if (result.success) {
      navigate(`/commandes/${result.orderId}`)
    } else {
      setCheckoutError(result.error)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&family=DM+Mono:wght@400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .cp-root {
          min-height: 100dvh;
          background: #080610;
          font-family: 'DM Sans', sans-serif;
          color: #fff;
          display: flex;
          flex-direction: column;
          max-width: 430px;
          margin: 0 auto;
          position: relative;
          opacity: ${cartLoading ? 0.55 : 1};
          transition: opacity 0.3s;
          pointer-events: ${cartLoading ? 'none' : 'auto'};
        }

        .cp-root::before {
          content: '';
          position: fixed;
          top: -120px; left: 50%;
          transform: translateX(-50%);
          width: 340px; height: 340px;
          background: radial-gradient(circle, rgba(108,63,200,0.18) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .cp-header {
          position: sticky; top: 0; z-index: 10;
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 20px 16px;
          background: rgba(8,6,16,0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .cp-header-left { display: flex; align-items: center; gap: 12px; }

        .cp-back-btn {
          width: 38px; height: 38px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.6); cursor: pointer;
        }

        .cp-title {
          font-family: 'Syne', sans-serif;
          font-size: 18px; font-weight: 700; color: #fff;
        }

        .cp-badge {
          font-size: 11px; font-weight: 700;
          background: #6C3FC8; color: #fff;
          border-radius: 100px; padding: 3px 10px;
        }

        .cp-steps {
          display: flex; align-items: center;
          padding: 14px 20px;
          position: relative; z-index: 1;
        }

        .cp-step { display: flex; align-items: center; gap: 6px; }

        .cp-step-dot {
          width: 22px; height: 22px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 700;
        }

        .cp-step-dot.active { background: linear-gradient(135deg, #6C3FC8, #2B6FE8); color: #fff; }
        .cp-step-dot.inactive {
          background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.25);
          border: 1px solid rgba(255,255,255,0.07);
        }

        .cp-step-label { font-size: 11px; font-weight: 500; }
        .cp-step-label.active { color: rgba(255,255,255,0.7); }
        .cp-step-label.inactive { color: rgba(255,255,255,0.2); }

        .cp-step-line {
          flex: 1; height: 1px;
          background: rgba(255,255,255,0.07);
          margin: 0 10px;
        }

        .cp-scroll {
          flex: 1; overflow-y: auto;
          padding: 0 20px 160px;
          position: relative; z-index: 1;
          scrollbar-width: none;
        }
        .cp-scroll::-webkit-scrollbar { display: none; }

        .cp-section-label {
          font-size: 10px; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: rgba(255,255,255,0.2);
          padding: 20px 0 12px;
        }

        .cp-marge {
          display: flex; align-items: center;
          background: rgba(249,115,22,0.07);
          border: 1px solid rgba(249,115,22,0.15);
          border-radius: 14px; padding: 14px 16px; margin: 0 0 4px;
        }

        .cp-marge-icon {
          width: 34px; height: 34px;
          background: rgba(249,115,22,0.1);
          border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }

        .cp-marge-title { font-size: 11px; color: rgba(249,115,22,0.7); font-weight: 400; margin-bottom: 2px; }
        .cp-marge-val { font-family: 'DM Mono', monospace; font-size: 16px; font-weight: 500; color: #F97316; }

        .cp-summary {
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px; padding: 18px; margin-top: 4px;
        }

        .cp-sum-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; font-size: 13px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .cp-sum-row:last-of-type { border-bottom: none; }

        .cp-sum-lbl { color: rgba(255,255,255,0.35); font-weight: 300; }
        .cp-sum-val { font-family: 'DM Mono', monospace; color: rgba(255,255,255,0.65); }
        .cp-sum-discount { color: #4ADE80; font-family: 'DM Mono', monospace; }
        .cp-sum-shipping { font-size: 11px; color: #22C55E; font-weight: 500; }

        .cp-total-row {
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 14px; margin-top: 6px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }

        .cp-total-lbl { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: #fff; }

        .cp-total-val {
          font-family: 'DM Mono', monospace;
          font-size: 24px; font-weight: 500; color: #fff;
          display: flex; align-items: baseline; gap: 5px;
        }

        .cp-total-currency {
          font-size: 11px; color: rgba(255,255,255,0.3);
          font-family: 'DM Sans', sans-serif; font-weight: 300;
        }

        .cp-skeleton {
          background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
          border-radius: 10px;
        }

        @keyframes shimmer { to { background-position: -200% 0; } }

        .cp-footer {
          position: fixed;
          bottom: 0; left: 50%; transform: translateX(-50%);
          width: 100%; max-width: 430px;
          padding: 16px 20px 28px;
          background: linear-gradient(to top, rgba(8,6,16,1) 70%, transparent);
          z-index: 20;
          display: flex; flex-direction: column; gap: 10px;
        }

        .btn-checkout {
          width: 100%; height: 56px;
          background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none; border-radius: 16px;
          font-family: 'Syne', sans-serif;
          font-size: 15px; font-weight: 700;
          color: #fff; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          -webkit-tap-highlight-color: transparent;
          box-shadow: 0 8px 32px rgba(108,63,200,0.35), 0 2px 8px rgba(43,111,232,0.25);
          transition: transform 0.15s, box-shadow 0.15s;
          touch-action: manipulation;
        }

        .btn-checkout:active { transform: scale(0.98); box-shadow: 0 4px 16px rgba(108,63,200,0.3); }
        .btn-checkout:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }

        .btn-continue {
          width: 100%; height: 44px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 500;
          color: rgba(255,255,255,0.35); cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 6px;
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }
        .btn-continue:active { background: rgba(255,255,255,0.07); }

        .spinner {
          width: 20px; height: 20px;
          border: 2px solid rgba(255,255,255,0.25);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.75s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-up { animation: slideUp 0.35s ease both; }
      `}</style>

      <div className="cp-root">

        {/* Header */}
        <div className="cp-header">
          <div className="cp-header-left">
            <button className="cp-back-btn" onClick={() => navigate(-1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </button>
            <span className="cp-title">Mon panier</span>
            {cart.length > 0 && <span className="cp-badge">{itemsCount}</span>}
          </div>
          {cart.length > 0 && (
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', fontWeight: 300 }}>
              {cart.length} article{cart.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Step indicator */}
        {cart.length > 0 && (
          <div className="cp-steps">
            <div className="cp-step">
              <div className="cp-step-dot active">1</div>
              <span className="cp-step-label active">Panier</span>
            </div>
            <div className="cp-step-line"/>
            <div className="cp-step">
              <div className="cp-step-dot inactive">2</div>
              <span className="cp-step-label inactive">Livraison</span>
            </div>
            <div className="cp-step-line"/>
            <div className="cp-step">
              <div className="cp-step-dot inactive">3</div>
              <span className="cp-step-label inactive">Paiement</span>
            </div>
          </div>
        )}

        {/* Scrollable body */}
        <div className="cp-scroll">

          {/* Loading skeleton */}
          {cartLoading ? (
            <div style={{ paddingTop: 20 }}>
              <p className="cp-section-label">Articles</p>
              {[1, 2, 3].map(n => (
                <div key={n} style={{ display: 'flex', gap: 14, padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="cp-skeleton" style={{ width: 60, height: 60, flexShrink: 0, borderRadius: 14 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
                    <div className="cp-skeleton" style={{ height: 14, width: '65%' }} />
                    <div className="cp-skeleton" style={{ height: 12, width: '40%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : cart.length === 0 ? (
            <EmptyCart />
          ) : (
            <div className="animate-up">

              {/* Items */}
              <p className="cp-section-label">Articles</p>
              {cart.map(item => (
                <CartItem
                  key={item.product_id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}

              {/* Coupon */}
              <p className="cp-section-label" style={{ paddingTop: 24 }}>Promotion</p>
              <CouponInput
                onApply={applyCoupon}
                onRemove={removeCoupon}
                appliedCoupon={appliedCoupon}
              />

              {/* Marge */}
              {totalMarge > 0 && (
                <>
                  <p className="cp-section-label" style={{ paddingTop: 24 }}>Votre bénéfice</p>
                  <div className="cp-marge">
                    <div className="cp-marge-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                      </svg>
                    </div>
                    <div style={{ marginLeft: 12 }}>
                      <p className="cp-marge-title">Marge estimée sur cette commande</p>
                      <p className="cp-marge-val">+{totalMarge.toLocaleString()} FCFA</p>
                    </div>
                  </div>
                </>
              )}

              {/* Summary */}
              <p className="cp-section-label" style={{ paddingTop: 20 }}>Récapitulatif</p>
              <div className="cp-summary">
                <div className="cp-sum-row">
                  <span className="cp-sum-lbl">Sous-total ({itemsCount} art.)</span>
                  <span className="cp-sum-val">{subtotal.toLocaleString()} FCFA</span>
                </div>
                {appliedCoupon && (
                  <div className="cp-sum-row">
                    <span className="cp-sum-lbl">Remise promo</span>
                    <span className="cp-sum-discount">−{appliedCoupon.discount_amount?.toLocaleString()} FCFA</span>
                  </div>
                )}
                <div className="cp-sum-row">
                  <span className="cp-sum-lbl">Livraison</span>
                  <span className="cp-sum-shipping">À calculer</span>
                </div>
                <div className="cp-total-row">
                  <span className="cp-total-lbl">Total</span>
                  <span className="cp-total-val">
                    {total.toLocaleString()}
                    <span className="cp-total-currency">FCFA</span>
                  </span>
                </div>
              </div>

              <div style={{ height: 8 }} />
            </div>
          )}
        </div>

        {/* Error toast */}
        {checkoutError && (
          <ErrorToast message={checkoutError} onClose={() => setCheckoutError(null)} />
        )}

        {/* Sticky footer */}
        {!cartLoading && cart.length > 0 && (
          <div className="cp-footer">
            <button
              className="btn-checkout"
              onClick={handleCheckout}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? (
                <span className="spinner" />
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                  </svg>
                  Passer la commande
                </>
              )}
            </button>
            <button className="btn-continue" onClick={() => navigate('/boutique')}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
              Continuer mes achats
            </button>
          </div>
        )}
      </div>
    </>
  )
}