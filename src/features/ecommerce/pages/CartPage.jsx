// ========== CART PAGE — ULTRA PRO, FINES PROPORTIONS ==========
// ADN: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #DE6936 · Blanc #FFFFFF

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import { Trash2, ChevronLeft, ShoppingBag, Tag, Zap } from 'lucide-react'

// ─── Composant panier vide ──────────────────────────────────────────────────
const EmptyCart = () => {
  const navigate = useNavigate()
  return (
    <div className="empty-cart">
      <div className="empty-icon">
        <ShoppingBag size={32} strokeWidth={1.2} />
      </div>
      <p className="empty-title">Panier vide</p>
      <p className="empty-desc">Ajoutez des produits depuis la boutique pour commencer.</p>
      <button className="empty-btn" onClick={() => navigate('/boutique')}>
        Explorer la boutique
      </button>
    </div>
  )
}

// ─── Article du panier ──────────────────────────────────────────────────────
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

  const thumbnail = item.product?.primaryImage?.image_url || item.product?.image_principale

  return (
    <div className={`cart-item ${updating ? 'updating' : ''}`}>
      <div className="cart-item-thumb">
        {thumbnail ? (
          <img src={thumbnail} alt={item.product?.nom} />
        ) : (
          <ShoppingBag size={20} strokeWidth={1.2} />
        )}
      </div>
      <div className="cart-item-info">
        <div className="cart-item-header">
          <p className="cart-item-name">{item.product?.nom || 'Produit'}</p>
          <button className="cart-item-remove" onClick={handleRemove}>
            <Trash2 size={12} strokeWidth={1.5} />
          </button>
        </div>
        <div className="cart-item-meta">
          <span className="cart-item-price">{item.prix_unitaire.toLocaleString()} FCFA</span>
          <div className="cart-item-stepper">
            <button onClick={() => handleUpdate(item.quantite - 1)} disabled={item.quantite <= 1}>
              −
            </button>
            <span>{item.quantite}</span>
            <button onClick={() => handleUpdate(item.quantite + 1)}>
              +
            </button>
          </div>
          <span className="cart-item-subtotal">{subtotal.toLocaleString()} FCFA</span>
        </div>
      </div>
    </div>
  )
}

// ─── Input code promo ───────────────────────────────────────────────────────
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
      <div className="coupon-active">
        <div className="coupon-active-icon">
          <Tag size={14} strokeWidth={1.5} />
        </div>
        <div className="coupon-active-info">
          <p className="coupon-active-code">{appliedCoupon.coupon?.code}</p>
          <p className="coupon-active-label">Code promo appliqué</p>
        </div>
        <p className="coupon-active-discount">-{appliedCoupon.discount_amount?.toLocaleString()} FCFA</p>
        <button onClick={onRemove} className="coupon-active-remove">
          <Trash2 size={12} strokeWidth={1.5} />
        </button>
      </div>
    )
  }

  return (
    <div className="coupon-section">
      {!open ? (
        <button className="coupon-trigger" onClick={() => setOpen(true)}>
          <Tag size={14} strokeWidth={1.5} />
          <span>J'ai un code promo</span>
          <ChevronLeft size={12} strokeWidth={2} className="chevron-right" />
        </button>
      ) : (
        <div className="coupon-form">
          <p className="coupon-form-label">Code promo</p>
          <div className="coupon-form-input">
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="EX: PROMO20"
              autoFocus
              onKeyPress={e => e.key === 'Enter' && handleApply()}
            />
            <button onClick={handleApply} disabled={!code.trim() || applying}>
              {applying ? '...' : 'OK'}
            </button>
          </div>
          {error && <p className="coupon-error">{error}</p>}
          <button className="coupon-cancel" onClick={() => setOpen(false)}>Annuler</button>
        </div>
      )}
    </div>
  )
}

// ─── Toast d'erreur ─────────────────────────────────────────────────────────
const ErrorToast = ({ message, onClose }) => (
  <div className="error-toast">
    <Zap size={14} strokeWidth={1.5} />
    <p>{message}</p>
    <button onClick={onClose}>
      <Trash2 size={10} strokeWidth={2} />
    </button>
  </div>
)

// ─── PAGE PRINCIPALE ────────────────────────────────────────────────────────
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

  const handleCheckout = async () => {
    if (checkoutLoading || cart.length === 0) return
    setCheckoutLoading(true)
    setCheckoutError(null)
    const result = await checkout()
    setCheckoutLoading(false)
    if (result.success) {
      // Navigation vers la page de checkout avec l'ID de commande
      navigate(`/checkout/${result.orderId}`)
    } else {
      setCheckoutError(result.error)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        .cart-root {
          min-height: 100vh;
          background: #080610;
          font-family: 'DM Sans', sans-serif;
          color: #fff;
          max-width: 480px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
        }

        /* Header */
        .cart-header {
          position: sticky;
          top: 0;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 20px 16px;
          background: rgba(8, 6, 16, 0.92);
          backdrop-filter: blur(20px);
          border-bottom: 0.5px solid rgba(255, 255, 255, 0.06);
        }
        .cart-header-left { display: flex; align-items: center; gap: 12px; }
        .cart-back {
          width: 36px; height: 36px;
          background: rgba(255, 255, 255, 0.04);
          border: 0.5px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          color: rgba(255, 255, 255, 0.6);
          transition: all 0.2s;
        }
        .cart-back:hover { background: rgba(255, 255, 255, 0.08); }
        .cart-title {
          font-size: 18px; font-weight: 600;
          letter-spacing: -0.3px;
        }
        .cart-badge {
          font-size: 10px; font-weight: 600;
          background: rgba(108, 63, 200, 0.2);
          color: #6C3FC8;
          border-radius: 100px;
          padding: 2px 8px;
          margin-left: 8px;
        }

        /* Steps */
        .cart-steps {
          display: flex;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 0.5px solid rgba(255, 255, 255, 0.04);
        }
        .step {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .step-dot {
          width: 20px; height: 20px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px; font-weight: 600;
        }
        .step-dot.active {
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          color: #fff;
        }
        .step-dot.inactive {
          background: rgba(255, 255, 255, 0.05);
          border: 0.5px solid rgba(255, 255, 255, 0.08);
          color: rgba(255, 255, 255, 0.2);
        }
        .step-label {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.02em;
        }
        .step-label.active { color: rgba(255, 255, 255, 0.7); }
        .step-label.inactive { color: rgba(255, 255, 255, 0.2); }
        .step-line {
          flex: 1;
          height: 0.5px;
          background: rgba(255, 255, 255, 0.06);
          margin: 0 10px;
        }

        /* Scroll area */
        .cart-scroll {
          flex: 1;
          overflow-y: auto;
          padding: 0 20px 100px;
          scrollbar-width: none;
        }
        .cart-scroll::-webkit-scrollbar { display: none; }

        /* Section label */
        .section-label {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.2);
          padding: 20px 0 12px;
        }

        /* Cart item */
        .cart-item {
          display: flex;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 0.5px solid rgba(255, 255, 255, 0.05);
          transition: opacity 0.2s;
        }
        .cart-item.updating { opacity: 0.4; pointer-events: none; }
        .cart-item-thumb {
          width: 56px; height: 56px;
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.03);
          border: 0.5px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .cart-item-thumb img {
          width: 100%; height: 100%;
          object-fit: cover;
        }
        .cart-item-info {
          flex: 1;
          min-width: 0;
        }
        .cart-item-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 8px;
        }
        .cart-item-name {
          font-size: 13px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.9);
          line-height: 1.3;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        .cart-item-remove {
          width: 28px; height: 28px;
          flex-shrink: 0;
          background: rgba(239, 68, 68, 0.06);
          border: 0.5px solid rgba(239, 68, 68, 0.12);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: rgba(239, 68, 68, 0.5);
          transition: all 0.2s;
        }
        .cart-item-remove:hover { background: rgba(239, 68, 68, 0.12); color: #ef4444; }
        .cart-item-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }
        .cart-item-price {
          font-size: 11px;
          font-family: 'DM Mono', monospace;
          color: rgba(255, 255, 255, 0.3);
        }
        .cart-item-stepper {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          border: 0.5px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
        }
        .cart-item-stepper button {
          width: 28px; height: 28px;
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.6);
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }
        .cart-item-stepper button:hover:not(:disabled) { color: #fff; }
        .cart-item-stepper button:disabled { opacity: 0.3; cursor: not-allowed; }
        .cart-item-stepper span {
          min-width: 32px;
          text-align: center;
          font-size: 13px;
          font-weight: 500;
          color: #fff;
        }
        .cart-item-subtotal {
          font-size: 12px;
          font-family: 'DM Mono', monospace;
          font-weight: 500;
          color: #fff;
        }

        /* Coupon */
        .coupon-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: 0.5px dashed rgba(108, 63, 200, 0.35);
          border-radius: 12px;
          padding: 12px 16px;
          color: rgba(108, 63, 200, 0.7);
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .coupon-trigger .chevron-right { margin-left: auto; transform: rotate(180deg); }
        .coupon-trigger:hover { border-color: rgba(108, 63, 200, 0.5); background: rgba(108, 63, 200, 0.03); }
        .coupon-form {
          background: rgba(108, 63, 200, 0.04);
          border: 0.5px solid rgba(108, 63, 200, 0.15);
          border-radius: 14px;
          padding: 16px;
        }
        .coupon-form-label {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.4);
          margin-bottom: 10px;
        }
        .coupon-form-input {
          display: flex;
          gap: 10px;
        }
        .coupon-form-input input {
          flex: 1;
          background: rgba(255, 255, 255, 0.04);
          border: 0.5px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 13px;
          font-family: 'DM Mono', monospace;
          color: #fff;
          outline: none;
          letter-spacing: 0.03em;
        }
        .coupon-form-input input:focus { border-color: #6C3FC8; }
        .coupon-form-input button {
          padding: 0 18px;
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          border: none;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        .coupon-form-input button:disabled { opacity: 0.4; cursor: not-allowed; }
        .coupon-error {
          font-size: 10px;
          color: #ef4444;
          margin-top: 8px;
        }
        .coupon-cancel {
          margin-top: 10px;
          background: none;
          border: none;
          font-size: 10px;
          color: rgba(255, 255, 255, 0.2);
          cursor: pointer;
        }
        .coupon-active {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(74, 222, 128, 0.05);
          border: 0.5px solid rgba(74, 222, 128, 0.15);
          border-radius: 14px;
          padding: 12px 14px;
        }
        .coupon-active-icon {
          width: 32px; height: 32px;
          background: rgba(74, 222, 128, 0.08);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4ADE80;
        }
        .coupon-active-info { flex: 1; }
        .coupon-active-code {
          font-size: 12px;
          font-weight: 600;
          color: #4ADE80;
        }
        .coupon-active-label {
          font-size: 9px;
          color: rgba(74, 222, 128, 0.6);
        }
        .coupon-active-discount {
          font-size: 13px;
          font-family: 'DM Mono', monospace;
          font-weight: 500;
          color: #4ADE80;
        }
        .coupon-active-remove {
          width: 28px; height: 28px;
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.2);
          cursor: pointer;
        }

        /* Summary */
        .cart-summary {
          background: rgba(255, 255, 255, 0.02);
          border: 0.5px solid rgba(255, 255, 255, 0.05);
          border-radius: 18px;
          padding: 18px;
          margin-top: 4px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 6px 0;
          font-size: 12px;
        }
        .summary-label { color: rgba(255, 255, 255, 0.35); font-weight: 400; }
        .summary-value { font-family: 'DM Mono', monospace; color: rgba(255, 255, 255, 0.6); }
        .summary-discount { color: #4ADE80; }
        .summary-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          margin-top: 6px;
          border-top: 0.5px solid rgba(255, 255, 255, 0.08);
        }
        .total-label {
          font-size: 14px;
          font-weight: 600;
          letter-spacing: -0.2px;
        }
        .total-value {
          font-size: 20px;
          font-weight: 600;
          font-family: 'DM Mono', monospace;
          letter-spacing: -0.5px;
        }
        .total-currency {
          font-size: 10px;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.3);
          margin-left: 4px;
        }

        /* Empty cart */
        .empty-cart {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 24px;
          text-align: center;
        }
        .empty-icon {
          width: 72px; height: 72px;
          background: rgba(108, 63, 200, 0.06);
          border: 0.5px solid rgba(108, 63, 200, 0.12);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(108, 63, 200, 0.4);
          margin-bottom: 20px;
        }
        .empty-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 6px;
        }
        .empty-desc {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.3);
          margin-bottom: 24px;
        }
        .empty-btn {
          padding: 12px 28px;
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          border: none;
          border-radius: 40px;
          font-size: 13px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
        }

        /* Error toast */
        .error-toast {
          position: fixed;
          bottom: 100px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(239, 68, 68, 0.12);
          border: 0.5px solid rgba(239, 68, 68, 0.25);
          border-radius: 40px;
          padding: 10px 16px;
          z-index: 50;
          max-width: 320px;
          animation: slideUp 0.3s ease;
        }
        .error-toast p { font-size: 12px; color: #ef4444; flex: 1; }
        .error-toast button {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.3);
          cursor: pointer;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        /* Sticky footer — seulement le bouton commander */
        .cart-footer {
          position: fixed;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 100%;
          max-width: 480px;
          padding: 16px 20px 24px;
          background: linear-gradient(to top, #080610 70%, transparent);
          z-index: 20;
        }
        .btn-checkout {
          width: 100%;
          height: 50px;
          background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
          border: none;
          border-radius: 40px;
          font-size: 14px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.15s;
        }
        .btn-checkout:active { transform: scale(0.98); opacity: 0.9; }
        .btn-checkout:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Animation */
        .animate-up { animation: fadeUp 0.35s ease both; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="cart-root">
        <div className="cart-header">
          <div className="cart-header-left">
            <button className="cart-back" onClick={() => navigate(-1)}>
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <span className="cart-title">Mon panier</span>
            {cart.length > 0 && <span className="cart-badge">{itemsCount}</span>}
          </div>
          {cart.length > 0 && (
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)' }}>
              {cart.length} article{cart.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-steps">
            <div className="step">
              <div className="step-dot active">1</div>
              <span className="step-label active">Panier</span>
            </div>
            <div className="step-line" />
            <div className="step">
              <div className="step-dot inactive">2</div>
              <span className="step-label inactive">Livraison</span>
            </div>
            <div className="step-line" />
            <div className="step">
              <div className="step-dot inactive">3</div>
              <span className="step-label inactive">Paiement</span>
            </div>
          </div>
        )}

        <div className="cart-scroll">
          {cartLoading ? (
            <div style={{ paddingTop: 20 }}>
              <div className="section-label">Articles</div>
              {[1, 2].map(n => (
                <div key={n} className="cart-item" style={{ opacity: 0.5 }}>
                  <div className="cart-item-thumb" style={{ background: 'rgba(255,255,255,0.04)' }} />
                  <div className="cart-item-info">
                    <div style={{ height: 12, width: '60%', background: 'rgba(255,255,255,0.04)', borderRadius: 6, marginBottom: 10 }} />
                    <div style={{ height: 10, width: '40%', background: 'rgba(255,255,255,0.04)', borderRadius: 6 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : cart.length === 0 ? (
            <EmptyCart />
          ) : (
            <div className="animate-up">
              <div className="section-label">Articles</div>
              {cart.map(item => (
                <CartItem
                  key={item.product_id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}

              <div className="section-label" style={{ paddingTop: 24 }}>Promotion</div>
              <CouponInput
                onApply={applyCoupon}
                onRemove={removeCoupon}
                appliedCoupon={appliedCoupon}
              />

              <div className="section-label" style={{ paddingTop: 24 }}>Récapitulatif</div>
              <div className="cart-summary">
                <div className="summary-row">
                  <span className="summary-label">Sous-total ({itemsCount} art.)</span>
                  <span className="summary-value">{subtotal.toLocaleString()} FCFA</span>
                </div>
                {appliedCoupon && (
                  <div className="summary-row">
                    <span className="summary-label">Remise</span>
                    <span className="summary-value summary-discount">−{appliedCoupon.discount_amount?.toLocaleString()} FCFA</span>
                  </div>
                )}
                <div className="summary-row">
                  <span className="summary-label">Livraison</span>
                  <span className="summary-value" style={{ color: '#22C55E', fontSize: 10 }}>Calculée à l'étape suivante</span>
                </div>
                <div className="summary-total">
                  <span className="total-label">Total</span>
                  <span className="total-value">
                    {total.toLocaleString()}
                    <span className="total-currency">FCFA</span>
                  </span>
                </div>
              </div>
              <div style={{ height: 20 }} />
            </div>
          )}
        </div>

        {checkoutError && <ErrorToast message={checkoutError} onClose={() => setCheckoutError(null)} />}

        {!cartLoading && cart.length > 0 && (
          <div className="cart-footer">
            <button className="btn-checkout" onClick={handleCheckout} disabled={checkoutLoading}>
              {checkoutLoading ? (
                <span className="spinner" />
              ) : (
                <>
                  Passer la commande
                  <ChevronLeft size={16} strokeWidth={1.5} style={{ transform: 'rotate(180deg)' }} />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  )
}