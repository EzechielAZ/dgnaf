// ========== BLOC 8 — CART SIDEBAR ==========
// Charte: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316 · Blanc #FFFFFF

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const EmptyCart = () => (
  <div style={{
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '48px 24px', gap: 16, textAlign: 'center',
  }}>
    <div style={{
      width: 64, height: 64,
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 18,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
      </svg>
    </div>
    <div>
      <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.4)', marginBottom: 6 }}>
        Panier vide
      </p>
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', fontWeight: 300, lineHeight: 1.5, maxWidth: 200 }}>
        Ajoutez des produits depuis la boutique pour commencer.
      </p>
    </div>
  </div>
)

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const [updating, setUpdating] = useState(false)
  const subtotal = item.prix_unitaire * item.quantite

  const handleUpdate = async (newQuantity) => {
    if (newQuantity === item.quantite || updating) return
    setUpdating(true)
    await onUpdateQuantity(item.product_id, newQuantity)
    setUpdating(false)
  }

  const handleRemove = async () => {
    setUpdating(true)
    await onRemove(item.product_id)
    setUpdating(false)
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '14px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      animation: 'fadeIn 0.3s ease',
      opacity: updating ? 0.5 : 1,
      pointerEvents: updating ? 'none' : 'auto',
    }}>
      {/* Image / placeholder */}
      <div style={{
        width: 48, height: 48, flexShrink: 0,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 10,
        overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {item.product?.image_principale ? (
          <img
            src={item.product.image_principale}
            alt={item.product.nom}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 600,
          color: 'rgba(255,255,255,0.85)', lineHeight: 1.3,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          marginBottom: 3,
        }}>
          {item.product?.nom || 'Produit'}
        </p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontFamily: 'DM Mono, monospace' }}>
          {item.prix_unitaire?.toLocaleString()} FCFA
        </p>
      </div>

      {/* Quantity stepper */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexShrink: 0 }}>
        <button
          onClick={() => handleUpdate(item.quantite - 1)}
          style={{
            width: 28, height: 28,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px 0 0 8px',
            color: 'rgba(255,255,255,0.5)',
            cursor: item.quantite > 1 ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s', fontSize: 14, fontWeight: 300,
          }}
          onMouseEnter={e => item.quantite > 1 && (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
        >
          −
        </button>
        <div style={{
          width: 32, height: 28,
          background: 'rgba(255,255,255,0.02)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'DM Mono, monospace', fontSize: 13, fontWeight: 500,
          color: '#fff',
        }}>
          {item.quantite}
        </div>
        <button
          onClick={() => handleUpdate(item.quantite + 1)}
          style={{
            width: 28, height: 28,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '0 8px 8px 0',
            color: 'rgba(255,255,255,0.5)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s', fontSize: 14, fontWeight: 300,
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
        >
          +
        </button>
      </div>

      {/* Subtotal */}
      <div style={{
        textAlign: 'right', flexShrink: 0, minWidth: 72,
      }}>
        <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, fontWeight: 500, color: '#fff' }}>
          {subtotal.toLocaleString()}
        </p>
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>FCFA</p>
      </div>

      {/* Remove */}
      <button
        onClick={handleRemove}
        style={{
          width: 28, height: 28, flexShrink: 0,
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.15)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(239,68,68,0.5)',
          cursor: 'pointer', transition: 'all 0.2s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'rgba(239,68,68,0.15)'
          e.currentTarget.style.color = 'rgba(239,68,68,0.9)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'rgba(239,68,68,0.08)'
          e.currentTarget.style.color = 'rgba(239,68,68,0.5)'
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  )
}

const CouponInput = ({ onApply, appliedCoupon, onRemove }) => {
  const [code, setCode] = useState('')
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')

  const handleApply = async () => {
    if (!code.trim() || applying) return
    setApplying(true)
    setError('')
    
    const result = await onApply(code)
    if (result?.success === false) {
      setError(result.error || 'Code invalide')
    } else {
      setCode('')
    }
    setApplying(false)
  }

  if (appliedCoupon) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center',
        background: 'rgba(74,222,128,0.08)',
        border: '1px solid rgba(74,222,128,0.15)',
        borderRadius: 10,
        padding: '8px 12px',
        margin: '8px 22px 0',
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2">
          <path d="M20 6L9 17l-5-5"/>
        </svg>
        <span style={{ marginLeft: 8, fontSize: 13, color: '#4ADE80' }}>
          Code {appliedCoupon.coupon?.code} appliqué
        </span>
        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#4ADE80' }}>
          -{appliedCoupon.discount_amount?.toLocaleString()} FCFA
        </span>
        <button
          onClick={onRemove}
          style={{
            marginLeft: 8,
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.3)',
            cursor: 'pointer',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    )
  }

  return (
    <div style={{ margin: '8px 22px 0' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Code promo"
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.04)',
            border: `1px solid ${error ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.07)'}`,
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: 12,
            color: '#fff',
            outline: 'none',
          }}
          onKeyPress={(e) => e.key === 'Enter' && handleApply()}
        />
        <button
          onClick={handleApply}
          disabled={!code.trim() || applying}
          style={{
            padding: '8px 16px',
            background: 'rgba(108,63,200,0.15)',
            border: '1px solid rgba(108,63,200,0.3)',
            borderRadius: 8,
            color: '#A78BFA',
            fontSize: 12,
            fontWeight: 600,
            cursor: code.trim() && !applying ? 'pointer' : 'not-allowed',
            opacity: code.trim() && !applying ? 1 : 0.5,
          }}
        >
          {applying ? '...' : 'Appliquer'}
        </button>
      </div>
      {error && (
        <p style={{ fontSize: 10, color: '#ef4444', marginTop: 4, marginLeft: 4 }}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function CartSidebar({ 
  cart, 
  onUpdateQuantity, 
  onRemove, 
  onCheckout,
  onApplyCoupon,
  onRemoveCoupon,
  appliedCoupon,
  cartLoading = false,
  subtotal,
  totalWithDiscount,
  totalItems
}) {
  const navigate = useNavigate()
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  const total = totalWithDiscount || cart.reduce((sum, item) => sum + (item.prix_unitaire * item.quantite), 0)
  const itemsCount = totalItems || cart.reduce((sum, item) => sum + item.quantite, 0)
  const totalMarge = cart.reduce((sum, item) => sum + ((item.marge_unitaire || 0) * item.quantite), 0)

  const handleCheckout = async () => {
    if (checkoutLoading || cart.length === 0) return
    setCheckoutLoading(true)
    await onCheckout()
    setCheckoutLoading(false)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap');

        .cart-root {
          font-family: 'DM Sans', sans-serif;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          opacity: ${cartLoading ? 0.5 : 1};
          transition: opacity 0.3s;
          pointer-events: ${cartLoading ? 'none' : 'auto'};
        }

        .cart-header {
          padding: 22px 22px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 4px;
        }

        .cart-title-group {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .cart-title {
          font-family: 'Syne', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
        }

        .cart-count {
          font-size: 11px;
          font-weight: 700;
          background: #6C3FC8;
          color: #fff;
          border-radius: 100px;
          padding: 2px 9px;
          min-width: 22px;
          text-align: center;
        }

        .cart-items {
          padding: 0 22px;
          max-height: 320px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: rgba(108,63,200,0.3) transparent;
        }

        .cart-items::-webkit-scrollbar { width: 3px; }
        .cart-items::-webkit-scrollbar-track { background: transparent; }
        .cart-items::-webkit-scrollbar-thumb { background: rgba(108,63,200,0.3); border-radius: 100px; }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(8px); }
          to { opacity: 1; transform: translateX(0); }
        }

        /* Loading overlay */
        .cart-loading {
          position: relative;
        }

        .cart-loading::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(8,6,16,0.5);
          backdrop-filter: blur(2px);
          z-index: 10;
        }

        /* Summary box */
        .cart-summary {
          margin: 4px 22px 0;
          padding: 16px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 12px;
        }

        .summary-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 13px;
        }

        .summary-row:last-child { margin-bottom: 0; }

        .summary-label { color: rgba(255,255,255,0.35); font-weight: 300; }
        .summary-val { color: rgba(255,255,255,0.7); font-family: 'DM Mono', monospace; font-size: 13px; }

        .summary-total-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 12px;
          margin-top: 8px;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .summary-total-label {
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #fff;
        }

        .summary-total-val {
          font-family: 'DM Mono', monospace;
          font-size: 20px;
          font-weight: 500;
          color: #fff;
        }

        .summary-total-val .currency {
          font-size: 11px;
          color: rgba(255,255,255,0.35);
          font-family: 'DM Sans', sans-serif;
          margin-left: 3px;
          font-weight: 400;
        }

        .summary-discount {
          color: #4ADE80;
          font-size: 12px;
        }

        /* Marge indicator */
        .marge-tag {
          display: flex;
          align-items: center;
          gap: 5px;
          background: rgba(249,115,22,0.08);
          border: 1px solid rgba(249,115,22,0.15);
          border-radius: 8px;
          padding: 6px 12px;
          margin: 12px 22px 0;
        }

        .marge-tag-text {
          font-size: 12px;
          color: rgba(249,115,22,0.8);
          font-weight: 400;
        }

        .marge-tag-val {
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          font-weight: 500;
          color: #F97316;
          margin-left: auto;
        }

        /* CTAs */
        .cart-actions {
          padding: 16px 22px 22px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .btn-checkout {
          width: 100%;
          height: 48px;
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          border: none;
          border-radius: 12px;
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.25s;
          position: relative;
          overflow: hidden;
        }

        .btn-checkout::before {
          content: '';
          position: absolute;
          top: 0; left: -100%; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transition: left 0.5s;
        }

        .btn-checkout:hover::before { left: 100%; }
        .btn-checkout:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 32px rgba(108,63,200,0.4);
        }

        .btn-checkout:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .btn-continue {
          width: 100%;
          height: 40px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255,255,255,0.4);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all 0.2s;
        }

        .btn-continue:hover {
          background: rgba(255,255,255,0.07);
          color: rgba(255,255,255,0.7);
        }

        /* Spinner */
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="cart-root">
        {/* Header */}
        <div className="cart-header">
          <div className="cart-title-group">
            <span className="cart-title">Mon panier</span>
            {cart.length > 0 && (
              <span className="cart-count">{itemsCount}</span>
            )}
          </div>
          {cart.length > 0 && (
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)', fontWeight: 300 }}>
              {cart.length} article{cart.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {cart.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            {/* Items */}
            <div className="cart-items">
              {cart.map(item => (
                <CartItem
                  key={item.product_id}
                  item={item}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemove}
                />
              ))}
            </div>

            {/* Coupon input */}
            {onApplyCoupon && (
              <CouponInput
                onApply={onApplyCoupon}
                onRemove={onRemoveCoupon}
                appliedCoupon={appliedCoupon}
              />
            )}

            {/* Marge tag */}
            {totalMarge > 0 && (
              <div className="marge-tag">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
                <span className="marge-tag-text">Votre marge estimée</span>
                <span className="marge-tag-val">+{totalMarge.toLocaleString()} FCFA</span>
              </div>
            )}

            {/* Summary */}
            <div className="cart-summary">
              <div className="summary-row">
                <span className="summary-label">Sous-total ({itemsCount} art.)</span>
                <span className="summary-val">{subtotal?.toLocaleString() || total.toLocaleString()} FCFA</span>
              </div>
              {appliedCoupon && (
                <div className="summary-row">
                  <span className="summary-label">Remise</span>
                  <span className="summary-discount">
                    -{appliedCoupon.discount_amount?.toLocaleString()} FCFA
                  </span>
                </div>
              )}
              <div className="summary-row">
                <span className="summary-label">Livraison</span>
                <span style={{ fontSize: 11, color: '#22C55E', fontWeight: 500 }}>À calculer</span>
              </div>
              <div className="summary-total-row">
                <span className="summary-total-label">Total</span>
                <span className="summary-total-val">
                  {total.toLocaleString()}
                  <span className="currency">FCFA</span>
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="cart-actions">
              <button 
                className="btn-checkout" 
                onClick={handleCheckout}
                disabled={checkoutLoading || cart.length === 0}
              >
                {checkoutLoading ? (
                  <span className="spinner" />
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                    </svg>
                    Passer la commande
                  </>
                )}
              </button>
              <button className="btn-continue" onClick={() => navigate('/boutique')}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 5l-7 7 7 7"/>
                </svg>
                Continuer mes achats
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}