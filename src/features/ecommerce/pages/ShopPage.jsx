// ========== SHOP PAGE — Design system Dashboard ==========
// Header géré par le Layout principal

import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import ProductGrid from '../components/ProductGrid'
import CartSidebar from '../components/CartSidebar'

export default function ShopPage() {
  const [searchParams] = useSearchParams()
  const [showCart, setShowCart] = useState(false)
  const {
    products, cart, loading, error,
    addToCart, removeFromCart, updateQuantity,
    clearCart, getCartTotal, checkout,
  } = useProducts()

  const added = searchParams.get('added')
  const cartCount = cart.reduce((acc, i) => acc + (i.quantity || 1), 0)

  const handleCheckout = async () => {
    const result = await checkout()
    // TODO: remplacer alert par un toast/modal dans le design system
    if (result.success) alert('Commande passée avec succès !')
    else alert('Erreur: ' + result.error)
  }

  return (
    <>
      <style>{SHOP_CSS}</style>
      <div className="sp-root">
        <main className="sp-main">

          {/* ── Page top ── */}
          <div className="sp-top">
            <div>
              <p className="sp-eyebrow">
                <span className="sp-dot" />
                Catalogue
              </p>
              <h1 className="sp-title">Boutique</h1>
            </div>
            <div className="sp-actions">
              {!loading && !error && products?.length > 0 && (
                <span className="sp-count">{products.length} produit{products.length > 1 ? 's' : ''}</span>
              )}
              <button
                className={`sp-cart-btn ${cartCount > 0 ? 'sp-cart-has' : ''}`}
                onClick={() => setShowCart(v => !v)}
                title="Panier"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                  <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
                </svg>
                {cartCount > 0 && (
                  <span className="sp-cart-count">{cartCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* ── Added toast ── */}
          {added && (
            <div className="sp-toast">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
              Produit ajouté au panier
            </div>
          )}

          {/* ── Content ── */}
          <div className={`sp-layout ${showCart ? 'sp-layout-open' : ''}`}>
            <div className="sp-grid-col">
              <ProductGrid
                products={products}
                loading={loading}
                error={error}
                onAddToCart={addToCart}
              />
            </div>

            <div className={`sp-cart-col ${showCart ? 'sp-cart-visible' : ''}`}>
              <CartSidebar
                cart={cart}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                onCheckout={handleCheckout}
              />
            </div>
          </div>

        </main>
      </div>
    </>
  )
}

const SHOP_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;700;800&display=swap');

  @keyframes sp-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.3;transform:scale(.55)} }
  @keyframes sp-fade  { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }

  .sp-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .sp-main {
    max-width: 1280px; margin: 0 auto;
    padding: 34px 28px;
  }

  /* Page top */
  .sp-top {
    display: flex; align-items: flex-start; justify-content: space-between;
    margin-bottom: 28px;
  }

  .sp-eyebrow {
    font-size: 11.5px; font-weight: 400;
    color: rgba(255,255,255,0.26);
    margin-bottom: 5px;
    display: flex; align-items: center; gap: 7px;
    font-family: 'Space Mono', monospace; letter-spacing: 0.02em;
  }

  .sp-dot {
    display: inline-block; width: 6px; height: 6px;
    background: #F97316; border-radius: 50%;
    box-shadow: 0 0 6px rgba(249,115,22,0.8);
    animation: sp-pulse 2.5s ease infinite;
  }

  .sp-title {
    font-size: 25px; font-weight: 800;
    color: #fff; letter-spacing: -0.035em; line-height: 1;
  }

  .sp-actions {
    display: flex; align-items: center; gap: 10px;
    padding-top: 18px;
  }

  .sp-count {
    font-size: 10px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18); letter-spacing: 0.05em;
  }

  .sp-cart-btn {
    position: relative;
    width: 34px; height: 34px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: rgba(255,255,255,0.32);
    transition: all 0.15s;
  }
  .sp-cart-btn:hover {
    background: rgba(255,255,255,0.07); color: #fff;
    border-color: rgba(255,255,255,0.12);
  }
  .sp-cart-has {
    border-color: rgba(108,63,200,0.3);
    color: rgba(255,255,255,0.7);
    background: rgba(108,63,200,0.08);
  }

  .sp-cart-count {
    position: absolute; top: -5px; right: -5px;
    min-width: 16px; height: 16px;
    background: #6C3FC8;
    border-radius: 8px; padding: 0 4px;
    font-size: 9px; font-weight: 800;
    font-family: 'Space Mono', monospace;
    display: flex; align-items: center; justify-content: center;
    color: #fff; letter-spacing: 0;
  }

  /* Toast */
  .sp-toast {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(74,222,128,0.07);
    border: 1px solid rgba(74,222,128,0.16);
    border-radius: 7px;
    padding: 8px 14px;
    font-size: 11px; font-weight: 600;
    color: #4ADE80;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.03em;
    margin-bottom: 20px;
    animation: sp-fade 0.3s ease;
  }

  /* Layout */
  .sp-layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
    transition: grid-template-columns 0.3s;
  }

  .sp-layout-open {
    grid-template-columns: 1fr 300px;
  }

  .sp-cart-col {
    display: none;
  }
  .sp-cart-visible {
    display: block;
  }

  /* Cart always visible on large screens */
  @media (min-width: 1024px) {
    .sp-layout { grid-template-columns: 1fr 280px; }
    .sp-cart-col { display: block; }
  }

  @media (max-width: 640px) {
    .sp-main { padding: 18px 14px; }
    .sp-layout { grid-template-columns: 1fr; }
  }
`