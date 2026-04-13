import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import ProductCard from './ProductCard'

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const IconEmpty = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 01-8 0"/>
  </svg>
)
const IconError = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)

// ─── SKELETON THEME ───────────────────────────────────────────────────────────
const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

// ─── CARD SKELETON ────────────────────────────────────────────────────────────
function ProductCardSkeleton() {
  return (
    <div className="pgs-card">
      <div className="pgs-thumb">
        <Skeleton height="100%" borderRadius={0} style={{ position:'absolute', inset:0 }} />
      </div>
      <div className="pgs-body">
        <Skeleton width={60}  height={9}  style={{ marginBottom:2 }} />
        <Skeleton width="78%" height={13} style={{ marginBottom:2 }} />
        <Skeleton width="52%" height={10} />
        <div className="pgs-divider" />
        <div className="pgs-price-row">
          <Skeleton width={88} height={15} />
          <Skeleton width={68} height={18} borderRadius={4} />
        </div>
        <div className="pgs-cta-row">
          <Skeleton width={34} height={34} borderRadius={8} />
          <Skeleton height={34} borderRadius={8} style={{ flex:1 }} />
        </div>
      </div>
    </div>
  )
}

// ─── PRODUCT GRID ─────────────────────────────────────────────────────────────
export default function ProductGrid({ products, loading, error, onAddToCart, cart }) {
  // Vérifier si un produit est dans le panier
  const isProductInCart = (productId) => {
    return cart?.some(item => item.product_id === productId) || false
  }

  if (loading) return (
    <SK>
      <style>{CSS}</style>
      <div className="pg-grid">
        {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </SK>
  )

  if (error) return (
    <>
      <style>{CSS}</style>
      <div className="pg-state">
        <span className="pg-state-icon pg-state-icon--error"><IconError /></span>
        <p className="pg-state-code pg-state-code--error">ERR · CHARGEMENT_ÉCHOUÉ</p>
        <p className="pg-state-label">{error}</p>
      </div>
    </>
  )

  if (!products || products.length === 0) return (
    <>
      <style>{CSS}</style>
      <div className="pg-state">
        <span className="pg-state-icon"><IconEmpty /></span>
        <p className="pg-state-code">CATALOGUE_VIDE</p>
        <p className="pg-state-label">Aucun produit disponible pour le moment.</p>
      </div>
    </>
  )

  return (
    <>
      <style>{CSS}</style>
      <div className="pg-grid">
        {products.map((product, i) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            onAddToCart={onAddToCart} 
            index={i} 
            isInCart={isProductInCart(product.id)}
          />
        ))}
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  /* ── Grid ─────────────────────────────────────────────────── */
  .pg-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }

  /* ── Card skeleton ────────────────────────────────────────── */
  .pgs-card {
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    overflow: hidden;
    background: #0C0918;
    display: flex;
    flex-direction: column;
  }

  .pgs-thumb {
    position: relative;
    aspect-ratio: 1;
    background: #100D1E;
    overflow: hidden;
    flex-shrink: 0;
  }

  .pgs-body {
    padding: 15px 15px 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
  }

  .pgs-divider {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin: 3px 0;
  }

  .pgs-price-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pgs-cta-row {
    display: flex;
    gap: 7px;
    margin-top: 2px;
  }

  /* ── Empty / Error state ──────────────────────────────────── */
  .pg-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 300px;
    gap: 10px;
    text-align: center;
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 14px;
    background: rgba(255,255,255,0.015);
    padding: 48px 24px;
  }

  .pg-state-icon {
    color: rgba(255,255,255,0.1);
    display: flex;
    margin-bottom: 4px;
  }
  .pg-state-icon--error {
    color: rgba(239,68,68,0.2);
  }

  .pg-state-code {
    font-size: 9.5px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.16);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .pg-state-code--error {
    color: rgba(239,68,68,0.35);
  }

  .pg-state-label {
    font-size: 12px;
    color: rgba(255,255,255,0.12);
    max-width: 240px;
    line-height: 1.6;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  /* ── Responsive ───────────────────────────────────────────── */
  @media (max-width: 1280px) { .pg-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 1024px) { .pg-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px)  { .pg-grid { grid-template-columns: 1fr; } }
`