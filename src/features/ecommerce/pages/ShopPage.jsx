import { useState, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import SearchBanner from '../search/components/SearchBanner'
import ProductGrid from '../components/ProductGrid'
import CartSidebar from '../components/CartSidebar'
import { Link } from 'react-router-dom'

// ─── TYPES ────────────────────────────────────────────────────────────────────
/**
 * @typedef {Object} CheckoutMessage
 * @property {boolean} success
 * @property {string} [orderId]
 * @property {string} [error]
 */

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconCart = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
  </svg>
)

const IconCheck = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6L9 17l-5-5" />
  </svg>
)

const IconClose = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconOrders = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)

const IconTag = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
)

const IconError = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

// ─── HELPER ───────────────────────────────────────────────────────────────────
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useState(() => {
    const mediaQuery = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  })

  return matches
}

// ─── SHOP PAGE ────────────────────────────────────────────────────────────────
export default function ShopPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [showCart, setShowCart] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState(null)

  const isMobile = useMediaQuery('(max-width: 640px)')
  const isTablet = useMediaQuery('(min-width: 641px) and (max-width: 1023px)')

  const {
    products,
    cart,
    cartLoading,
    appliedCoupon,
    loading,
    error,
    addToCart,
    removeFromCart,
    updateQuantity,
    getCartSubtotal,
    getCartTotalWithDiscount,
    applyCoupon,
    removeCoupon,
    checkout,
  } = useProducts()

  const added = searchParams.get('added')

  const cartCount = useMemo(() =>
    cart.reduce((acc, i) => acc + (i.quantite ?? 1), 0),
    [cart]
  )

  const subtotal = useMemo(() =>
    getCartSubtotal?.() ?? 0,
    [getCartSubtotal, cart]
  )

  const totalWithDiscount = useMemo(() =>
    getCartTotalWithDiscount?.() ?? subtotal,
    [getCartTotalWithDiscount, subtotal, cart]
  )

  const handleCartOpen = () => {
    if (isMobile) {
      navigate('/panier')
    } else {
      setShowCart(v => !v)
    }
  }

  const handleCheckout = async () => {
    const result = await checkout()
    setCheckoutMessage(result)
    if (result.success) setShowCart(false)
  }

  const sidebarProps = {
    cart,
    cartLoading,
    appliedCoupon,
    onUpdateQuantity: updateQuantity,
    onRemove: removeFromCart,
    onCheckout: handleCheckout,
    onApplyCoupon: applyCoupon,
    onRemoveCoupon: removeCoupon,
    subtotal,
    totalWithDiscount,
    totalItems: cartCount,
  }

  return (
    <>
      <style suppressHydrationWarning>{CSS}</style>
      <div className="sp-root">
        <main className="sp-main">

          {/* ── Top ── */}
          <div className="sp-top">
            <div>
              <p className="sp-eyebrow">
                <span className="sp-dot" />
                Catalogue
              </p>
              <h1 className="sp-title">Boutique</h1>
            </div>

            <div className="sp-actions">
              <Link
                to="/commandes"
                className="sp-cart-btn"
                title="Commandes"
                aria-label="Voir mes commandes"
              >
                <IconOrders />
              </Link>
              <button
                className={`sp-cart-btn ${cartCount > 0 ? 'sp-cart-has' : ''}`}
                onClick={handleCartOpen}
                title="Panier"
                aria-label="Ouvrir le panier"
              >
                <IconCart />
                {cartCount > 0 && (
                  <span className="sp-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* ── Separator ── */}
          <div className="sp-sep" />

          {/* ── Messages ── */}
          {added && (
            <div className="sp-toast sp-toast-success">
              <IconCheck />
              Produit ajouté au panier
            </div>
          )}

          {checkoutMessage && (
            <div className={`sp-toast ${checkoutMessage.success ? 'sp-toast-success' : 'sp-toast-error'}`}>
              {checkoutMessage.success ? <IconCheck /> : <IconError />}
              {checkoutMessage.success
                ? `Commande #${checkoutMessage.orderId?.slice(0, 8)} créée avec succès !`
                : checkoutMessage.error}
            </div>
          )}

          {/* ── BANNER DE RECHERCHE ── */}
          <SearchBanner />

          {/* ── Layout ── */}
          <div className={`sp-layout ${showCart && !isMobile ? 'sp-layout-open' : ''}`}>

            {/* Grille produits - PASSAGE DE cart EN PROP */}
            <div className="sp-grid-col">
              <ProductGrid
                products={products}
                loading={loading}
                error={error}
                onAddToCart={addToCart}
                cart={cart}
              />
            </div>

            {/* Sidebar panier — tablette / desktop uniquement */}
            {!isMobile && (
              <aside className={`sp-cart-col ${showCart ? 'sp-cart-visible' : ''}`}>
                <div className="sp-cart-inner">
                  <div className="sp-cart-head">
                    <span className="sp-cart-title">
                      <IconCart />
                      Panier
                      {cartCount > 0 && <span className="sp-cart-title-count">{cartCount}</span>}
                    </span>
                    <button
                      className="sp-cart-close"
                      onClick={() => setShowCart(false)}
                      aria-label="Fermer le panier"
                    >
                      <IconClose />
                    </button>
                  </div>
                  <CartSidebar {...sidebarProps} />
                </div>
              </aside>
            )}
          </div>
        </main>

        {/* ── Drawer — tablette seulement ── */}
        {!isMobile && isTablet && showCart && (
          <>
            <div className="sp-overlay" onClick={() => setShowCart(false)} />
            <div className="sp-drawer">
              <div className="sp-drawer-handle" />
              <div className="sp-cart-head sp-drawer-head">
                <span className="sp-cart-title">
                  <IconCart />
                  Panier
                  {cartCount > 0 && <span className="sp-cart-title-count">{cartCount}</span>}
                </span>
                <button
                  className="sp-cart-close"
                  onClick={() => setShowCart(false)}
                  aria-label="Fermer le panier"
                >
                  <IconClose />
                </button>
              </div>
              <div className="sp-drawer-body">
                <CartSidebar {...sidebarProps} />
              </div>
            </div>
          </>
        )}

        {/* ── FAB mobile → navigue vers /panier ── */}
        {isMobile && cartCount > 0 && (
          <button
            className="sp-fab"
            onClick={() => navigate('/panier')}
            aria-label="Voir le panier"
          >
            <IconCart />
            <span className="sp-fab-count">{cartCount > 99 ? '99+' : cartCount}</span>
          </button>
        )}
      </div>
    </>
  )
}

// ─── CSS ───────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes sp-pulse    { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes fade-up     { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes sp-toast-in { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes sp-drawer-in{ from{transform:translateY(100%)} to{transform:translateY(0)} }
  @keyframes sp-overlay-in{ from{opacity:0} to{opacity:1} }
  @keyframes sp-fab-in   { from{opacity:0;transform:scale(.7) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }

  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  /* ── Root ─────────────────────────────────────────────────── */
  .sp-root {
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

  .sp-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 34px 28px 80px;
  }

  /* ── Top ──────────────────────────────────────────────────── */
  .sp-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 16px;
    animation: fade-up 0.35s ease both;
  }

  .sp-eyebrow {
    font-size: 11.5px;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 7px;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
  }

  .sp-dot {
    display: inline-block;
    width: 6px; height: 6px;
    background: #F97316;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(249,115,22,0.8);
    animation: sp-pulse 2.5s ease infinite;
  }

  .sp-title {
    font-size: 25px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
  }

  /* ── Actions ──────────────────────────────────────────────── */
  .sp-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-top: 18px;
  }

  .sp-count {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.22);
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 4px;
    padding: 3px 9px;
    letter-spacing: 0.04em;
  }

  /* ── Cart button ──────────────────────────────────────────── */
  .sp-cart-btn {
    position: relative;
    width: 34px; height: 34px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.32);
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    flex-shrink: 0;
  }
  .sp-cart-btn:hover {
    background: rgba(255,255,255,0.07);
    color: #fff;
    border-color: rgba(255,255,255,0.12);
  }
  .sp-cart-has {
    border-color: rgba(108,63,200,0.3);
    color: rgba(255,255,255,0.7);
    background: rgba(108,63,200,0.08);
  }
  .sp-cart-has:hover {
    background: rgba(108,63,200,0.14);
    border-color: rgba(108,63,200,0.45);
    color: #fff;
  }

  .sp-cart-badge {
    position: absolute;
    top: -5px; right: -5px;
    min-width: 16px; height: 16px;
    background: #6C3FC8;
    border-radius: 8px;
    padding: 0 4px;
    font-size: 9px; font-weight: 800;
    font-family: 'Space Mono', monospace;
    display: flex; align-items: center; justify-content: center;
    color: #fff;
    letter-spacing: 0;
    border: 1.5px solid #080610;
  }

  /* ── Separator ─────────────────────────────────────────────── */
  .sp-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 20px;
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }

  /* ── Toast ─────────────────────────────────────────────────── */
  .sp-toast {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border-radius: 7px;
    padding: 8px 14px;
    font-size: 11px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.03em;
    margin-bottom: 18px;
    animation: sp-toast-in 0.3s ease both;
  }
  .sp-toast-success {
    background: rgba(74,222,128,0.07);
    border: 1px solid rgba(74,222,128,0.16);
    color: #4ADE80;
  }
  .sp-toast-error {
    background: rgba(239,68,68,0.07);
    border: 1px solid rgba(239,68,68,0.16);
    color: #F87171;
  }

  /* ── Layout ─────────────────────────────────────────────────── */
  .sp-layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
    animation: fade-up 0.4s ease both;
    animation-delay: 80ms;
  }
  .sp-grid-col { min-width: 0; }

  /* ── Desktop sidebar ──────────────────────────────────────── */
  .sp-cart-col { display: none; }

  .sp-cart-inner {
    position: sticky;
    top: 24px;
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    overflow: hidden;
  }

  /* ── Cart head (shared desktop + drawer) ─────────────────── */
  .sp-cart-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    background: rgba(255,255,255,0.015);
  }

  .sp-cart-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.55);
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .sp-cart-title-count {
    font-size: 9px;
    color: #A78BFA;
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.2);
    border-radius: 4px;
    padding: 1px 6px;
    letter-spacing: 0.04em;
  }

  .sp-cart-close {
    width: 26px; height: 26px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.28);
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }
  .sp-cart-close:hover {
    background: rgba(239,68,68,0.08);
    border-color: rgba(239,68,68,0.18);
    color: #F87171;
  }

  /* ── Mobile overlay ───────────────────────────────────────── */
  .sp-overlay {
    position: fixed; inset: 0;
    background: rgba(8,6,16,0.72);
    backdrop-filter: blur(3px);
    z-index: 40;
    animation: sp-overlay-in 0.2s ease both;
  }

  /* ── Mobile bottom drawer ─────────────────────────────────── */
  .sp-drawer {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    background: #0D0A1C;
    border-top: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px 20px 0 0;
    z-index: 50;
    max-height: 82vh;
    animation: sp-drawer-in 0.32s cubic-bezier(0.32, 0.72, 0, 1) both;
  }

  .sp-drawer-handle {
    width: 36px; height: 4px;
    background: rgba(255,255,255,0.1);
    border-radius: 2px;
    margin: 12px auto 0;
  }

  .sp-drawer-head {
    margin: 8px 0 0;
    border-radius: 0;
  }

  .sp-drawer-body {
    overflow-y: auto;
    max-height: calc(82vh - 80px);
    padding-bottom: env(safe-area-inset-bottom, 16px);
    -webkit-overflow-scrolling: touch;
  }
  .sp-drawer-body::-webkit-scrollbar { display: none; }

  /* ── FAB mobile ───────────────────────────────────────────── */
  .sp-fab {
    position: fixed;
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
    right: 20px;
    width: 52px; height: 52px;
    background: #6C3FC8;
    border: none;
    border-radius: 14px;
    cursor: pointer;
    color: #fff;
    box-shadow: 0 4px 24px rgba(108,63,200,0.45), 0 0 0 1px rgba(108,63,200,0.3);
    z-index: 30;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    transition: transform 0.15s, box-shadow 0.15s;
    animation: sp-fab-in 0.35s cubic-bezier(0.34,1.56,0.64,1) both;
    animation-delay: 200ms;
  }
  .sp-fab:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(108,63,200,0.55), 0 0 0 1px rgba(108,63,200,0.4);
  }
  .sp-fab:active { transform: scale(0.95); }

  .sp-fab-count {
    font-size: 9px;
    font-weight: 800;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.85);
    letter-spacing: 0;
    line-height: 1;
  }

  /* ── Responsive ───────────────────────────────────────────── */

  /* Tablette : sidebar + drawer actifs, FAB désactivé */
  @media (min-width: 641px) and (max-width: 1023px) {
    .sp-layout-open {
      grid-template-columns: 1fr 280px;
    }
    .sp-layout-open .sp-cart-col {
      display: block;
    }
    .sp-overlay { display: block; }
    .sp-drawer  { display: flex; flex-direction: column; }
    .sp-fab { display: none !important; }
  }

  /* Desktop : sidebar toujours visible */
  @media (min-width: 1024px) {
    .sp-layout {
      grid-template-columns: 1fr 300px;
    }
    .sp-cart-col { display: block; }
    .sp-cart-btn { display: none; }
    .sp-overlay,
    .sp-drawer,
    .sp-fab { display: none !important; }
  }

  /* Mobile : FAB uniquement, pas de drawer */
  @media (max-width: 640px) {
    .sp-main { padding: 18px 14px 100px; }
    .sp-title { font-size: 20px; }
    .sp-top { margin-bottom: 12px; }
    .sp-actions { padding-top: 14px; }

    .sp-overlay { display: none !important; }
    .sp-drawer  { display: none !important; }
    .sp-fab { display: flex; }
    .sp-cart-col { display: none !important; }
  }
`