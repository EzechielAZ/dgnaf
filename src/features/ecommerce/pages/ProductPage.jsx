// ========== PRODUCT PAGE — Design system Dashboard ==========
// Header géré par le Layout principal

import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useProducts } from '../hooks/useProducts'
import ProductDetail from '../components/ProductDetail'

const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentProduct, productVideos, loading, error, loadProduct, addToCart } = useProducts()

  useEffect(() => {
    if (id) loadProduct(id)
  }, [id, loadProduct])

  return (
    <>
      <style>{PP_CSS}</style>
      <div className="pp-root">
        <main className="pp-main">

          {/* Back nav */}
          <button className="pp-back" onClick={() => navigate('/boutique')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Boutique
          </button>

          {/* Loading */}
          {loading && (
            <SK>
              <div className="pp-skeleton">
                {/* Image */}
                <Skeleton height={420} borderRadius={14} />
                {/* Info */}
                <div style={{ display:'flex', flexDirection:'column', gap:14, paddingTop:8 }}>
                  <Skeleton width={80}  height={10} />
                  <Skeleton width="70%" height={28} />
                  <Skeleton width="45%" height={28} />
                  <Skeleton width="100%" height={10} />
                  <Skeleton width="85%"  height={10} />
                  <Skeleton width="60%"  height={10} />
                  <div style={{ display:'flex', gap:10, marginTop:12 }}>
                    <Skeleton height={44} borderRadius={10} style={{ flex:1 }} />
                    <Skeleton width={44} height={44} borderRadius={10} />
                  </div>
                </div>
              </div>
            </SK>
          )}

          {/* Error */}
          {!loading && (error || !currentProduct) && (
            <div className="pp-error">
              <p className="pp-error-text">{error || 'Produit non trouvé'}</p>
              <button className="pp-retry" onClick={() => navigate('/boutique')}>
                ← Retour à la boutique
              </button>
            </div>
          )}

          {/* Content */}
          {!loading && !error && currentProduct && (
            <ProductDetail
              product={currentProduct}
              videos={productVideos}
              onAddToCart={addToCart}
            />
          )}

        </main>
      </div>
    </>
  )
}

const PP_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;700;800&display=swap');

  .pp-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610; color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .pp-main {
    max-width: 1280px; margin: 0 auto;
    padding: 28px 28px 48px;
  }

  /* Back button */
  .pp-back {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 6px 12px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 7px;
    color: rgba(255,255,255,0.3);
    font-size: 11px; font-weight: 600;
    font-family: 'Bricolage Grotesque', sans-serif;
    cursor: pointer; letter-spacing: 0.02em;
    transition: all 0.15s;
    margin-bottom: 28px;
  }
  .pp-back:hover {
    background: rgba(255,255,255,0.06);
    color: rgba(255,255,255,0.65);
    border-color: rgba(255,255,255,0.12);
  }

  /* Skeleton layout — 2 colonnes */
  .pp-skeleton {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
  }

  /* Error */
  .pp-error {
    padding: 64px 24px; text-align: center;
    border: 1px solid rgba(239,68,68,0.1);
    border-radius: 14px;
    background: rgba(239,68,68,0.03);
    display: flex; flex-direction: column; align-items: center; gap: 16px;
  }

  .pp-error-text {
    font-size: 11px; font-family: 'Space Mono', monospace;
    color: rgba(239,68,68,0.5); letter-spacing: 0.05em;
  }

  .pp-retry {
    padding: 7px 16px;
    background: rgba(108,63,200,0.1);
    border: 1px solid rgba(108,63,200,0.22);
    border-radius: 7px;
    color: #A78BFA; font-size: 11px; font-weight: 600;
    font-family: 'Bricolage Grotesque', sans-serif;
    cursor: pointer; letter-spacing: 0.02em;
    transition: all 0.15s;
  }
  .pp-retry:hover {
    background: rgba(108,63,200,0.18);
    border-color: rgba(108,63,200,0.4);
    color: #C4B5FD;
  }

  @media (max-width: 768px) {
    .pp-skeleton { grid-template-columns: 1fr; }
    .pp-main { padding: 18px 14px 36px; }
  }
`