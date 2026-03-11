// ========== PRODUCT GRID — Design system Dashboard ==========

import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import ProductCard from './ProductCard'

const SK = ({ children }) => (
  <SkeletonTheme baseColor="#100D20" highlightColor="#1C1735" borderRadius={6} duration={1.5}>
    {children}
  </SkeletonTheme>
)

function ProductCardSkeleton() {
  return (
    <div style={{ border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden', background:'#0C0918' }}>
      {/* Thumb 1:1 */}
      <Skeleton height={0} style={{ paddingTop:'100%' }} borderRadius={0} />
      <div style={{ padding:'16px 16px 18px', display:'flex', flexDirection:'column', gap:8 }}>
        <Skeleton width={60}  height={9}  />
        <Skeleton width="80%" height={13} />
        <Skeleton width="55%" height={10} />
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:4 }}>
          <Skeleton width={90} height={15} />
          <Skeleton width={70} height={18} borderRadius={4} />
        </div>
        <div style={{ display:'flex', gap:7, marginTop:4 }}>
          <Skeleton width={34} height={34} borderRadius={8} />
          <Skeleton height={34} borderRadius={8} style={{ flex:1 }} />
        </div>
      </div>
    </div>
  )
}

export default function ProductGrid({ products, loading, error, onAddToCart }) {

  if (loading) {
    return (
      <SK>
        <div className="pg-grid">
          {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
        <style>{GRID_CSS}</style>
      </SK>
    )
  }

  if (error) {
    return (
      <>
        <style>{GRID_CSS}</style>
        <div className="pg-empty">
          <p className="pg-empty-text">{error}</p>
        </div>
      </>
    )
  }

  if (!products || products.length === 0) {
    return (
      <>
        <style>{GRID_CSS}</style>
        <div className="pg-empty">
          <div className="pg-empty-icon">◉</div>
          <p className="pg-empty-text">AUCUN PRODUIT DISPONIBLE</p>
        </div>
      </>
    )
  }

  return (
    <>
      <style>{GRID_CSS}</style>
      <div className="pg-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>
    </>
  )
}

const GRID_CSS = `
  .pg-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .pg-empty {
    padding: 56px 24px;
    text-align: center;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    background: rgba(255,255,255,0.02);
    display: flex; flex-direction: column; align-items: center; gap: 10px;
  }

  .pg-empty-icon {
    font-size: 24px;
    color: rgba(255,255,255,0.1);
  }

  .pg-empty-text {
    font-size: 10.5px; font-weight: 600;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.18);
    letter-spacing: 0.06em;
  }

  @media (max-width: 1280px) { .pg-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 1024px) { .pg-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 480px)  { .pg-grid { grid-template-columns: 1fr; } }
`