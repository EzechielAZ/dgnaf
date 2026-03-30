// features/ecommerce/components/ProductDetail/ProductInfo.js
import { IconDot, IconX, IconWarn, IconZap, IconStar } from './icons'

export default function ProductInfo({ product, inStock, isLowStock }) {
  return (
    <>
      {product.categorie && <span className="pd-category">{product.categorie}</span>}

      <h1 className="pd-title">{product.nom}</h1>

      <div className="pd-price-row">
        <div className="pd-price">
          {product.prix_vente?.toLocaleString()}
          <span className="pd-currency">FCFA</span>
        </div>
        <span className={`pd-stock-inline ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
          {inStock
            ? isLowStock ? <><IconWarn /> {product.stock} restants</> : <><IconDot /> En stock</>
            : <><IconX /> Rupture</>
          }
        </span>
      </div>

      {product.marge && (
        <div className="pd-marge-row">
          <IconZap />
          <span>Commission revendeur : </span>
          <strong>+{product.marge?.toLocaleString()} FCFA</strong>
        </div>
      )}

      <div className="pd-divider" />

      <div className="pd-desc-block">
        <div className="pd-section-head">
          <span className="pd-section-label">Description</span>
        </div>
        <p className="pd-desc">
          {product.description_detaillee || product.description_courte}
        </p>
      </div>

      <div className="pd-divider" />

      <div className="pd-points-banner">
        <span className="pd-points-icon"><IconStar /></span>
        <div>
          <p className="pd-points-title">Gagnez des points</p>
          <p className="pd-points-sub">Regardez les vidéos de présentation de ce produit pour accumuler des points de fidélité.</p>
        </div>
      </div>
    </>
  )
}