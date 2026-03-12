import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useProducts } from '../hooks/useProducts'
import ProductDetail from '../components/ProductDetail'

// ─── SKELETON THEME ───────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconBack = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M19 12H5M12 5l-7 7 7 7"/>
  </svg>
)
const IconRetry = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
  </svg>
)
const IconErrorBox = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const IconStore = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 01-8 0"/>
  </svg>
)

// ─── SKELETON ─────────────────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <SK>
      <style>{CSS}</style>
      <div className="pp-root">
        <main className="pp-main">
          {/* Back breadcrumb skeleton */}
          <div style={{ marginBottom: 28 }}>
            <Skeleton width={90} height={26} borderRadius={7} />
          </div>

          {/* 2-col skeleton */}
          <div className="pp-skeleton">
            {/* Image bloc */}
            <div>
              <Skeleton height={420} borderRadius={13} style={{ marginBottom: 10 }} />
              <div style={{ display: 'flex', gap: 8 }}>
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} width={64} height={64} borderRadius={9} />
                ))}
              </div>
            </div>

            {/* Info bloc */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 8 }}>
              <Skeleton width={72} height={18} borderRadius={4} />
              <div>
                <Skeleton width="80%" height={30} style={{ marginBottom: 6 }} />
                <Skeleton width="55%" height={30} />
              </div>
              <Skeleton width={110} height={22} borderRadius={6} style={{ marginTop: 4 }} />
              <div style={{ marginTop: 8 }}>
                <Skeleton width="100%" height={9} style={{ marginBottom: 8 }} />
                <Skeleton width="90%"  height={9} style={{ marginBottom: 8 }} />
                <Skeleton width="68%"  height={9} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <Skeleton height={46} borderRadius={10} style={{ flex: 1 }} />
                <Skeleton width={46} height={46} borderRadius={10} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </SK>
  )
}

// ─── PRODUCT PAGE ─────────────────────────────────────────────────────────────
export default function ProductPage() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const { currentProduct, productVideos, loading, error, loadProduct, addToCart } = useProducts()

  useEffect(() => {
    if (id) loadProduct(id)
  }, [id, loadProduct])

  if (loading) return <ProductSkeleton />

  return (
    <>
      <style>{CSS}</style>
      <div className="pp-root">
        <main className="pp-main">

          {/* ── Breadcrumb back ── */}
          <nav className="pp-nav" aria-label="Navigation">
            <button className="pp-back" onClick={() => navigate('/boutique')}>
              <IconBack />
              Boutique
            </button>
            {!loading && !error && currentProduct && (
              <>
                <span className="pp-breadcrumb-sep">/</span>
                <span className="pp-breadcrumb-current">
                  {currentProduct.nom}
                </span>
              </>
            )}
          </nav>

          {/* ── Error ── */}
          {(error || !currentProduct) && (
            <div className="pp-error">
              <span className="pp-error-icon"><IconErrorBox /></span>
              <p className="pp-error-code">ERR · {error || 'PRODUIT_INTROUVABLE'}</p>
              <p className="pp-error-label">
                {error ? 'Une erreur est survenue lors du chargement.' : 'Ce produit n\'existe pas ou a été retiré.'}
              </p>
              <div className="pp-error-actions">
                <button className="pp-retry" onClick={() => loadProduct(id)}>
                  <IconRetry /> Réessayer
                </button>
                <button className="pp-back-shop" onClick={() => navigate('/boutique')}>
                  <IconStore /> Retour boutique
                </button>
              </div>
            </div>
          )}

          {/* ── Content ── */}
          {!error && currentProduct && (
            <div className="pp-content">
              <ProductDetail
                product={currentProduct}
                videos={productVideos}
                onAddToCart={addToCart}
              />
            </div>
          )}

        </main>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @keyframes fade-up    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fade-in    { from{opacity:0} to{opacity:1} }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Root ─────────────────────────────────────────────────── */
  .pp-root {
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

  .pp-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 28px 28px 64px;
  }

  /* ── Breadcrumb nav ───────────────────────────────────────── */
  .pp-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 28px;
    animation: fade-up 0.35s ease both;
    min-width: 0;
  }

  .pp-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 7px;
    color: rgba(255,255,255,0.3);
    font-size: 11px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
    flex-shrink: 0;
  }
  .pp-back:hover {
    background: rgba(108,63,200,0.08);
    color: #A78BFA;
    border-color: rgba(108,63,200,0.22);
  }

  .pp-breadcrumb-sep {
    font-size: 11px;
    color: rgba(255,255,255,0.1);
    font-family: 'Space Mono', monospace;
    flex-shrink: 0;
  }

  .pp-breadcrumb-current {
    font-size: 11px;
    color: rgba(255,255,255,0.22);
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  /* ── Skeleton layout ──────────────────────────────────────── */
  .pp-skeleton {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
    align-items: start;
  }

  /* ── Error ────────────────────────────────────────────────── */
  .pp-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 320px;
    gap: 12px;
    text-align: center;
    border: 1px solid rgba(239,68,68,0.08);
    border-radius: 14px;
    background: rgba(239,68,68,0.02);
    padding: 48px 24px;
    animation: fade-up 0.4s ease both;
  }

  .pp-error-icon {
    color: rgba(239,68,68,0.25);
    display: flex;
    margin-bottom: 4px;
  }

  .pp-error-code {
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(239,68,68,0.4);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .pp-error-label {
    font-size: 12.5px;
    color: rgba(255,255,255,0.18);
    max-width: 260px;
    line-height: 1.6;
  }

  .pp-error-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .pp-retry {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    background: rgba(239,68,68,0.07);
    border: 1px solid rgba(239,68,68,0.14);
    border-radius: 7px;
    color: #F87171;
    font-size: 10.5px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .pp-retry:hover {
    background: rgba(239,68,68,0.12);
    border-color: rgba(239,68,68,0.25);
  }

  .pp-back-shop {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 7px;
    color: #A78BFA;
    font-size: 10.5px;
    font-weight: 600;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .pp-back-shop:hover {
    background: rgba(108,63,200,0.14);
    border-color: rgba(108,63,200,0.32);
  }

  /* ── Content ──────────────────────────────────────────────── */
  .pp-content {
    animation: fade-up 0.4s ease both;
    animation-delay: 40ms;
  }

  /* ── Responsive ───────────────────────────────────────────── */
  @media (max-width: 768px) {
    .pp-skeleton { grid-template-columns: 1fr; gap: 24px; }
  }

  @media (max-width: 640px) {
    .pp-main { padding: 18px 14px 48px; }
    .pp-nav  { margin-bottom: 20px; }
    .pp-breadcrumb-current { display: none; } /* Trop étroit sur mobile */
    .pp-error { padding: 36px 16px; min-height: 260px; }
    .pp-error-actions { flex-direction: column; width: 100%; }
    .pp-retry, .pp-back-shop { width: 100%; justify-content: center; }
  }
`