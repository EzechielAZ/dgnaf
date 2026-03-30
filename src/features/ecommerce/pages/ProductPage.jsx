import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import ProductDetail from '../components/ProductDetail/ProductDetail'

// ─── SPINNER ────────────────────────────────────────────────────────────────
const Spinner = () => (
  <div className="spinner-container">
    <div className="spinner"></div>
    <style>{`
      .spinner-container {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #080610;
        z-index: 1000;
      }
      .spinner {
        width: 48px;
        height: 48px;
        border: 3px solid rgba(108, 63, 200, 0.2);
        border-top-color: #6C3FC8;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `}</style>
  </div>
)

// ─── PRODUCT PAGE ──────────────────────────────────────────────────────────
export default function ProductPage() {
  const { id } = useParams()
  const { currentProduct, productVideos, loading, error, loadProduct, addToCart } = useProducts()
  const [showFab, setShowFab] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    if (id) loadProduct(id)
  }, [id, loadProduct])

  // Gestion du scroll pour le bouton flottant
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowFab(false)
      } else {
        setShowFab(true)
      }
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  if (loading) return <Spinner />

  if (error || !currentProduct) {
    return (
      <div className="error-container" style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        background: '#080610',
        fontFamily: 'Bricolage Grotesque, sans-serif'
      }}>
        <div style={{ textAlign: 'center', color: 'rgba(239,68,68,0.7)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{ marginBottom: 16 }}>
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <p style={{ marginBottom: 8, fontWeight: 500 }}>Une erreur est survenue</p>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{error || 'Produit non trouvé'}</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <style>{`
        /* Header fin et moderne */
        .product-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 6px 12px !important;
          background: #000;
          backdrop-filter: none;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }

        .header-btn {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.2s ease;
          color: rgba(255,255,255,0.7);
        }

        .header-btn:hover {
          background: rgba(255,255,255,0.08);
          color: #fff;
        }

        .header-group {
          display: flex;
          gap: 8px;
        }

        /* Bouton flottant */
        .floating-cart {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          transition: transform 0.3s ease, opacity 0.3s ease;
          width: calc(100% - 48px);
          max-width: 400px;
        }

        .floating-cart.hide {
          transform: translateX(-50%) translateY(100px);
          opacity: 0;
          pointer-events: none;
        }

        .floating-cart-btn {
          width: 100%;
          height: 52px;
          background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none;
          border-radius: 28px;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: #fff;
          letter-spacing: 0.01em;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 4px 20px rgba(108, 63, 200, 0.4);
          transition: all 0.2s ease;
        }

        .floating-cart-btn:active {
          transform: scale(0.98);
        }

        /* ✅ Correction : padding-top ajusté pour que la vidéo colle parfaitement au header */
        .product-content {
          padding-top: 45px !important;   /* Header desktop ≈ 51px + 1px sécurité */
        }

        @media (max-width: 640px) {
          .product-header {
            padding: 10px 16px;
          }
          .header-btn {
            width: 34px;
            height: 34px;
          }
          .floating-cart {
            bottom: 16px;
            width: calc(100% - 32px);
          }
          .floating-cart-btn {
            height: 48px;
            font-size: 14px;
          }
          .product-content {
            padding-top: 56px;   /* Header mobile ≈ 55px + 1px sécurité */
          }
        }
      `}</style>

      <header className="product-header">
        <button className="header-btn" onClick={() => window.history.back()} aria-label="Retour">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div className="header-group">
          <button className="header-btn" aria-label="Sauvegarder">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
            </svg>
          </button>
          <button className="header-btn" aria-label="Ajouter aux favoris">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>
      </header>

      <div className="product-content">
        <ProductDetail
          product={currentProduct}
          videos={productVideos}
          onAddToCart={addToCart}
        />
      </div>

      <div className={`floating-cart ${!showFab ? 'hide' : ''}`}>
        <button 
          className="floating-cart-btn"
          onClick={() => addToCart(currentProduct, 1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
          </svg>
          Ajouter au panier
        </button>
      </div>
    </>
  )
}