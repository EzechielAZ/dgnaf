// features/ecommerce/components/ProductDetail/ProductInfo.js
import { useNavigate } from 'react-router-dom'
import { IconDot, IconX, IconWarn, IconStar, PlayCircle } from './icons'

export default function ProductInfo({ product, inStock, isLowStock, videoId, hasPurchased }) {
  const navigate = useNavigate()

  const handleWatchVideos = () => {
    if (videoId) {
      navigate(`/video-rewards/play/${videoId}`)
    }
  }

  const hasPromo =
    product.real_price != null &&
    product.promo_price != null &&
    Number(product.real_price) > Number(product.promo_price)

  return (
    <>
      {product.categorie && <span className="pd-category">{product.categorie}</span>}

      <h1 className="pd-title">{product.nom}</h1>

      <div className="pd-price-row">
        <div className="pd-price-block">
          {hasPromo && (
            <div className="pd-price-barred">
              <span className="pd-price-barred__num">{Number(product.real_price).toLocaleString()}</span>
              <span className="pd-currency-barred">FCFA</span>
            </div>
          )}
          <div className="pd-price">
            {product.prix_vente?.toLocaleString()}
            <span className="pd-currency">FCFA</span>
          </div>
        </div>
        <span className={`pd-stock-inline ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
          {inStock
            ? isLowStock ? <><IconWarn /> {product.stock} restants</> : <><IconDot /> En stock</>
            : <><IconX /> Rupture</>
          }
        </span>
      </div>

      {product.is_unlock_product && hasPurchased && (
        <div className="pd-owned-badge">✓ Vous possédez déjà ce produit</div>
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

      {/* Bouton Gagnez des points - uniquement si une vidéo existe */}
      {videoId && (
        <button className="pd-points-btn" onClick={handleWatchVideos}>
          <span className="pd-points-icon"><PlayCircle /></span>
          <div className="pd-points-content">
            <span className="pd-points-title">Gagnez des points</span>
            <span className="pd-points-sub">Regardez la vidéo de présentation de ce produit</span>
          </div>
          <span className="pd-points-arrow">→</span>
        </button>
      )}

      <style>{`
        .pd-price-block {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .pd-price-barred {
          font-size: 15px;
          font-weight: 600;
          color: rgba(255,255,255,0.35);
          line-height: 1;
        }
        .pd-price-barred__num {
          text-decoration: line-through;
        }
        .pd-currency-barred {
          font-size: 10px;
          margin-left: 4px;
          color: rgba(255,255,255,0.25);
        }
        .pd-points-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(135deg, rgba(222,105,54,0.12) 0%, rgba(108,63,200,0.08) 100%);
          border: 1px solid rgba(222,105,54,0.2);
          border-radius: 14px;
          padding: 14px 16px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }
        .pd-points-btn:hover {
          background: linear-gradient(135deg, rgba(222,105,54,0.2) 0%, rgba(108,63,200,0.12) 100%);
          border-color: rgba(222,105,54,0.4);
          transform: translateY(-1px);
        }
        .pd-points-btn:active {
          transform: translateY(0);
        }
        .pd-points-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: rgba(222,105,54,0.15);
          border-radius: 10px;
          color: #DE6936;
        }
        .pd-points-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .pd-points-title {
          font-size: 13px;
          font-weight: 700;
          color: #fff;
        }
        .pd-points-sub {
          font-size: 11px;
          color: rgba(255,255,255,0.4);
        }
        .pd-points-arrow {
          font-size: 16px;
          color: #DE6936;
          opacity: 0.6;
          transition: transform 0.2s;
        }
        .pd-points-btn:hover .pd-points-arrow {
          transform: translateX(4px);
          opacity: 1;
        }
          .pd-owned-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 10px;
          padding: 6px 12px;
          background: rgba(16,185,129,0.12);
          border: 1px solid rgba(16,185,129,0.3);
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: #10b981;
          width: fit-content;
        }
      `}</style>
    </>
  )
}