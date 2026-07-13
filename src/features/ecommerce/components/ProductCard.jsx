import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Drawer } from 'vaul'
import { ShoppingCart, Eye, ExternalLink, Check, AlertTriangle, Minus, Plus, Star } from 'lucide-react'
import { CloudArrowDown } from '@phosphor-icons/react'

// ─── HELPER : logique prix réel / promo ─────────────────────────────────────
const getPriceInfo = (product) => {
  const price = product.prix_vente || product.price || 0
  const hasPromo =
    product.real_price != null &&
    product.promo_price != null &&
    Number(product.real_price) > Number(product.promo_price)

  return {
    displayPrice: price, // toujours prix_vente = prix réellement facturé
    barredPrice: hasPromo ? Number(product.real_price) : null,
    hasPromo,
  }
}

const formatFCFA = (value) => Number(value).toLocaleString('fr-FR')

// ─── COMPOSANT BOTTOM SHEET (ADD TO CART MODAL) ─────────────────────────────
const AddToCartSheet = ({ open, onOpenChange, product, onAddToCart, isInCart }) => {
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  const increment = () => {
    if (quantity < product.stock) setQuantity(q => q + 1)
  }
  const decrement = () => {
    if (quantity > 1) setQuantity(q => q - 1)
  }

  const handleAdd = async () => {
    setAdding(true)
    await onAddToCart(product, quantity)
    setAdding(false)
    onOpenChange(false)
    setQuantity(1)
  }

  const thumbnail = product.primaryImage?.image_url || product.image_principale || ''
  const { displayPrice, barredPrice, hasPromo } = getPriceInfo(product)
  const formattedPrice = formatFCFA(displayPrice)
  const formattedBarredPrice = hasPromo ? formatFCFA(barredPrice) : null
  const averageRating = product.average_rating || 0
  const reviewCount = product.review_count || 0

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="drawer-overlay-pro" />
        <Drawer.Content className="drawer-content-pro">
          <div className="drawer-handle-pro" />
          <div className="drawer-inner-pro">
            <div className="product-summary">
              {thumbnail && (
                <img src={thumbnail} alt={product.nom} className="product-image" />
              )}
              <div className="product-info">
                <h3 className="product-title">{product.nom}</h3>
                <div className="product-rating">
                  <div className="stars">
                    {[1,2,3,4,5].map(star => (
                      <Star key={star} size={12} fill={star <= Math.round(averageRating) ? '#DE6936' : 'none'} />
                    ))}
                  </div>
                  <span className="review-count">({reviewCount} avis)</span>
                </div>
                <p className="product-desc">
                  {product.description_courte || 'Découvrez ce produit exceptionnel'}
                </p>
                <div className="product-price-row">
                  {hasPromo && (
                    <span className="product-price-barred">
                      <span className="product-price-barred__num">{formattedBarredPrice}</span> FCFA
                    </span>
                  )}
                  <span className="product-price">{formattedPrice} FCFA</span>
                </div>
              </div>
            </div>

            <div className="quantity-section">
              <div className="quantity-label">QUANTITÉ</div>
              <div className="quantity-controls">
                <button onClick={decrement} disabled={quantity <= 1} className="qty-btn">
                  <Minus size={16} />
                </button>
                <span className="qty-value">{quantity}</span>
                <button onClick={increment} disabled={quantity >= product.stock} className="qty-btn">
                  <Plus size={16} />
                </button>
                <span className="stock-info">Stock: {product.stock}</span>
              </div>
            </div>

            <button onClick={handleAdd} disabled={adding} className="add-to-cart-btn-pro">
              {adding ? (
                <span className="spinner-small" />
              ) : (
                <>
                  <ShoppingCart size={18} />
                  {isInCart ? `Ajouter ${quantity} supplémentaire(s)` : 'Ajouter au panier'}
                </>
              )}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

// ─── PRODUCT CARD ───────────────────────────────────────────────────────────
export default function ProductCard({ product, onAddToCart, index = 0, isInCart = false }) {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const inStock = product.stock > 0
  const isLowStock = product.stock > 0 && product.stock <= 5
  const averageRating = product.average_rating || 0
  const reviewCount = product.review_count || 0
  const { displayPrice, barredPrice, hasPromo } = getPriceInfo(product)

  const handleAddToCartClick = async (e) => {
    e.stopPropagation()
    if (!inStock || adding) return
    setSheetOpen(true)
  }

  const handleAddToCart = async (productToAdd, quantity) => {
    setAdding(true)
    setError(null)
    try {
      await onAddToCart(productToAdd, quantity)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout au panier")
      setTimeout(() => setError(null), 3000)
    } finally {
      setAdding(false)
    }
  }

  const handleCardClick = () => {
    navigate(`/produit/${product.id}`)
  }

  const getButtonText = () => {
    if (isInCart && inStock) return 'Déjà dans le panier'
    if (!inStock) return 'Rupture'
    return 'Ajouter'
  }

  const getButtonClass = () => {
    if (isInCart && inStock) return 'st-in-cart'
    if (!inStock) return 'st-out'
    return 'st-ok'
  }

  const formatRating = (rating) => {
    return rating.toFixed(1)
  }

  return (
    <>
      <style>{CSS}</style>
      <div
        className={`pc-wrap ${hovered ? 'pc-hover' : 'pc-rest'}`}
        style={{ animationDelay: `${index * 50}ms` }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleCardClick}
      >
        <div className="pc-inner">
          {/* ── Thumbnail ─────────────────────────────────────── */}
          <div className="pc-thumb">
            {product.image_principale ? (
              <img
                src={product.image_principale}
                alt={product.nom}
                className={`pc-img ${hovered ? 'pc-img-zoom' : ''}`}
              />
            ) : (
              <div className="pc-thumb-empty">
                <div className="pc-thumb-icon">
                  <ShoppingCart size={22} strokeWidth={1.2} />
                </div>
              </div>
            )}

            {/* Glow ambiance */}
            <div className="pc-thumb-glow" />

            {/* Rating badge sur l'image (haut-gauche) */}
            {reviewCount > 0 && (
              <div className="pc-rating-badge">
                <Star size={10} fill="#DE6936" stroke="none" />
                <span>{formatRating(averageRating)}</span>
                <span className="pc-rating-count">({reviewCount})</span>
              </div>
            )}

            {/* Badge produit digital (Phosphor icon) — bas-gauche */}
            {product.is_digital && (
              <div className="pc-digital-badge" title="Produit numérique">
                <CloudArrowDown size={11} weight="fill" />
                <span>Digital</span>
              </div>
            )}

            {/* Badge promo (%) — bas-droite */}
            {hasPromo && (
              <div className="pc-promo-badge">
                -{Math.round(100 - (Number(displayPrice) / Number(barredPrice)) * 100)}%
              </div>
            )}

            {/* Quick view overlay — desktop only */}
            <div className={`pc-overlay ${hovered ? 'pc-overlay-show' : ''}`}>
              <Link
                to={`/produit/${product.id}`}
                className="pc-quickview"
                onClick={(e) => e.stopPropagation()}
              >
                <Eye size={13} />
                Voir le produit
              </Link>
            </div>
          </div>

          {/* ── Body ──────────────────────────────────────────── */}
          <div className="pc-body">
            {/* Catégorie (en haut) */}
            {(product.categorie || product.category) && (
              <span className="pc-category">{product.categorie || product.category}</span>
            )}

            {/* Nom du produit (titre) */}
            <h3 className="pc-name">{product.nom || product.name || product.title || 'Produit sans nom'}</h3>

            {/* Description courte - tronquée si trop longue */}
            {(product.description_courte || product.short_description || product.description) && (
              <p className="pc-desc">
                {(product.description_courte || product.short_description || product.description)
                  .substring(0, 120)
                  .trim() + ((product.description_courte || product.short_description || product.description).length > 120 ? '...' : '')}
              </p>
            )}

            <div className="pc-divider" />

            {/* Prix + rating inline */}
            <div className="pc-price-row">
              <div className="pc-price-block">
                {hasPromo && (
                  <div className="pc-price-barred">
                    <span className="pc-price-barred__num">{formatFCFA(barredPrice)}</span>
                    <span className="pc-currency-barred">FCFA</span>
                  </div>
                )}
                <div className="pc-price">
                  {formatFCFA(displayPrice)}
                  <span className="pc-currency">FCFA</span>
                </div>
              </div>
              {reviewCount > 0 && (
                <div className="pc-rating-inline">
                  <Star size={10} fill="#DE6936" stroke="none" />
                  <span>{formatRating(averageRating)}</span>
                  <span className="pc-rating-count">({reviewCount})</span>
                </div>
              )}
            </div>

            {/* Badge type (vidéo, produit, etc.) */}
            {product.type && (
              <div className="pc-type-badge">
                <span className="pc-type-badge__inner">
                  {product.type === 'video' ? '🎥 Vidéo' : product.type === 'product' ? '📦 Produit' : product.type}
                </span>
              </div>
            )}

            {/* Badge stock (en bas) - seulement si c'est un produit */}
            {product.stock !== undefined && (
              <div className="pc-stock-badge">
                <span className={`pc-stock-badge__inner ${inStock ? (isLowStock ? 'low' : 'ok') : 'out'}`}>
                  {inStock ? (
                    isLowStock ? (
                      <>
                        <AlertTriangle size={8} /> {product.stock} restants
                      </>
                    ) : (
                      <>
                        <span className="pc-dot" /> En stock
                      </>
                    )
                  ) : (
                    <>
                      <span className="pc-x" /> Rupture
                    </>
                  )}
                </span>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="pc-error" onClick={(e) => e.stopPropagation()}>
                <AlertTriangle size={9} /> {error}
              </div>
            )}

            {/* CTA */}
            <div className="pc-cta">
              <Link
                to={`/produit/${product.id}`}
                className="pc-btn-detail"
                title="Voir les détails"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={13} />
              </Link>

              <button
                className={`pc-btn-cart ${getButtonClass()} ${added ? 'st-added' : ''}`}
                onClick={handleAddToCartClick}
                disabled={!inStock || adding || isInCart}
                title={!inStock ? 'Produit en rupture' : isInCart ? 'Déjà dans votre panier' : 'Ajouter au panier'}
              >
                {adding ? (
                  <span className="pc-spinner" />
                ) : added ? (
                  <>
                    <Check size={12} />
                    Ajouté
                  </>
                ) : (
                  <>
                    <ShoppingCart size={12} />
                    {getButtonText()}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sheet Modal */}
      <AddToCartSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        product={product}
        onAddToCart={handleAddToCart}
        isInCart={isInCart}
      />
    </>
  )
}

// ─── CSS (complet avec styles reviews, promo et modal) ──────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,300;400;500;600;700;800&display=swap');

  @property --pc-angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }

  @keyframes pc-border-spin { to { --pc-angle: 360deg; } }
  @keyframes pc-fade-up { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pc-spin    { to { transform: rotate(360deg); } }
  @keyframes pc-check   { 0%{transform:scale(.5)} 70%{transform:scale(1.2)} 100%{transform:scale(1)} }
  @keyframes pc-overlay { from{opacity:0} to{opacity:1} }
  @keyframes pc-error-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-3px); }
    75% { transform: translateX(3px); }
  }

  /* ── Wrap ─────────────────────────────────────────────────── */
  .pc-wrap {
    position: relative;
    border-radius: 14px;
    animation: pc-fade-up 0.4s ease both;
    cursor: pointer;
  }

  .pc-rest {
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.2s;
  }
  .pc-rest:hover { border-color: rgba(255,255,255,0.1); }

  .pc-hover {
    padding: 1px;
    border: none;
    background: conic-gradient(from var(--pc-angle), #6C3FC8 0%, #2B6FE8 28%, #6C3FC8 55%, transparent 68%);
    animation: pc-fade-up 0.4s ease both, pc-border-spin 3s linear infinite;
  }

  .pc-hover::before {
    content: '';
    position: absolute; inset: -1px;
    border-radius: inherit;
    background: conic-gradient(from var(--pc-angle), #6C3FC8, #2B6FE8, transparent);
    filter: blur(12px);
    opacity: 0.09;
    z-index: -1;
    animation: pc-border-spin 3s linear infinite;
  }

  .pc-inner {
    background: #0C0918;
    border-radius: 13px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
    font-family: 'Bricolage Grotesque', sans-serif;
    position: relative;
    z-index: 0;
  }

  /* ── Thumb ────────────────────────────────────────────────── */
  .pc-thumb {
    position: relative;
    aspect-ratio: 1;
    background: #100D1E;
    overflow: hidden;
    flex-shrink: 0;
  }

  .pc-img {
    width: 100%; height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
    display: block;
  }
  .pc-img-zoom { transform: scale(1.05); }

  .pc-thumb-empty {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
  }
  .pc-thumb-icon {
    width: 52px; height: 52px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.1);
  }

  .pc-thumb-glow {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse at 80% 10%, rgba(108,63,200,1), transparent 65%);
    opacity: 0.05;
    pointer-events: none;
  }

  /* Rating badge sur l'image (haut-gauche) */
  .pc-rating-badge {
    position: absolute;
    top: 8px;
    left: 8px;
    display: flex;
    align-items: center;
    gap: 4px;
    background: rgba(0,0,0,0.65);
    backdrop-filter: blur(4px);
    padding: 3px 8px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 600;
    color: #fff;
    font-family: 'DM Mono', monospace;
    z-index: 2;
  }
  .pc-rating-badge span { line-height: 1; }
  .pc-rating-count {
    font-size: 8px;
    color: rgba(255,255,255,0.5);
    margin-left: 2px;
  }

  /* Badge produit digital (icône Phosphor, coin bas-gauche) */
  .pc-digital-badge {
    position: absolute;
    bottom: 8px;
    left: 8px;
    display: flex;
    align-items: center;
    gap: 4px;
    background: linear-gradient(135deg, rgba(108,63,200,0.9), rgba(43,111,232,0.9));
    backdrop-filter: blur(4px);
    padding: 3px 8px 3px 6px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: #fff;
    font-family: 'Space Mono', monospace;
    text-transform: uppercase;
    z-index: 2;
    box-shadow: 0 2px 8px rgba(108,63,200,0.3);
  }

  /* Badge promo (%), coin bas-droit */
  .pc-promo-badge {
    position: absolute;
    bottom: 8px;
    right: 8px;
    background: #DE6936;
    color: #fff;
    font-size: 10px;
    font-weight: 800;
    font-family: 'Space Mono', monospace;
    padding: 3px 7px;
    border-radius: 6px;
    z-index: 2;
    box-shadow: 0 2px 8px rgba(222,105,54,0.35);
  }

  /* ── Quick view overlay ───────────────────────────────────── */
  .pc-overlay {
    position: absolute; inset: 0;
    background: rgba(8,6,16,0.55);
    display: flex; align-items: center; justify-content: center;
    opacity: 0; transition: opacity 0.22s ease;
    backdrop-filter: blur(5px);
    z-index: 3;
  }
  .pc-overlay-show { opacity: 1; }

  .pc-quickview {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.13);
    border-radius: 8px;
    padding: 9px 18px;
    color: #fff; font-size: 11.5px; font-weight: 600;
    text-decoration: none; letter-spacing: 0.02em;
    transition: background 0.15s, border-color 0.15s, transform 0.15s;
    font-family: 'Bricolage Grotesque', sans-serif;
  }
  .pc-quickview:hover {
    background: rgba(108,63,200,0.22);
    border-color: rgba(108,63,200,0.38);
    transform: translateY(-1px);
  }

  /* ── Body ─────────────────────────────────────────────────── */
  .pc-body {
    padding: 15px 15px 16px;
    display: flex; flex-direction: column; gap: 6px;
    flex: 1;
  }

  .pc-category {
    font-size: 9.5px; font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em; text-transform: uppercase;
    color: rgba(108,63,200,0.9);
  }

  .pc-name {
    font-size: 13.5px; font-weight: 700;
    color: #fff; letter-spacing: -0.015em; line-height: 1.3;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
  }

  .pc-desc {
    font-size: 11px;
    color: rgba(255,255,255,0.18);
    line-height: 1.5;
    display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden;
    font-weight: 400;
  }

  .pc-divider {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin: 3px 0;
  }

  /* ── Price row with rating inline ─────────────────────────── */
  .pc-price-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }

  .pc-price-block {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .pc-price-barred {
    font-family: 'Space Mono', monospace;
    font-size: 15px;
    font-weight: 600;
    color: rgba(255,255,255,0.35);
    line-height: 1;
  }
  .pc-price-barred__num {
    text-decoration: line-through;
  }
  .pc-currency-barred {
    font-size: 10px;
    margin-left: 4px;
    color: rgba(255,255,255,0.25);
    text-decoration: none;
  }

  .pc-price {
    font-family: 'Space Mono', monospace;
    font-size: 24px; font-weight: 800;
    color: #fff; line-height: 1;
    letter-spacing: -0.01em;
  }

  .pc-currency {
    font-size: 12px; font-weight: 500;
    color: rgba(255,255,255,0.4);
    margin-left: 5px; letter-spacing: 0.04em;
    font-family: 'Bricolage Grotesque', sans-serif;
  }

  .pc-rating-inline {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    font-weight: 500;
    color: rgba(255,255,255,0.5);
    font-family: 'DM Mono', monospace;
  }
  .pc-rating-inline span:first-of-type { font-weight: 600; color: #DE6936; }

  /* Badge stock */
  .pc-stock-badge {
    margin: 4px 0 2px;
  }
  .pc-stock-badge__inner {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.05em;
    padding: 3px 8px;
    border-radius: 4px;
    line-height: 1;
  }
  .pc-stock-badge__inner.ok {
    color: #4ade80;
    background: rgba(74, 222, 128, 0.08);
    border: 1px solid rgba(74, 222, 128, 0.14);
  }
  .pc-stock-badge__inner.low {
    color: #f97316;
    background: rgba(249, 115, 22, 0.08);
    border: 1px solid rgba(249, 115, 22, 0.14);
  }
  .pc-stock-badge__inner.out {
    color: rgba(239, 68, 68, 0.65);
    background: rgba(239, 68, 68, 0.06);
    border: 1px solid rgba(239, 68, 68, 0.1);
  }
  .pc-dot, .pc-x {
    display: inline-block;
    width: 6px; height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .pc-x {
    width: 8px; height: 8px;
    background: none;
    position: relative;
  }
  .pc-x::before, .pc-x::after {
    content: '';
    position: absolute;
    width: 8px; height: 1px;
    background: currentColor;
    top: 50%; left: 0;
    transform: rotate(45deg);
  }
  .pc-x::after { transform: rotate(-45deg); }

  /* ── Type badge ───────────────────────────────────────────── */
  .pc-type-badge {
    margin-bottom: 8px;
  }
  .pc-type-badge__inner {
    display: inline-flex;
    align-items: center;
    font-size: 9px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 2px 6px;
    border-radius: 3px;
    background: rgba(108, 63, 200, 0.1);
    color: #A78BFA;
    border: 1px solid rgba(108, 63, 200, 0.2);
  }

  /* ── Error message ────────────────────────────────────────── */
  .pc-error {
    display: flex; align-items: center; gap: 5px;
    font-size: 10px;
    font-family: 'Space Mono', monospace;
    color: rgba(239,68,68,0.8);
    background: rgba(239,68,68,0.08);
    border: 1px solid rgba(239,68,68,0.15);
    border-radius: 4px;
    padding: 5px 8px;
    margin: 2px 0;
    animation: pc-error-shake 0.3s ease;
  }

  /* ── CTA ──────────────────────────────────────────────────── */
  .pc-cta {
    display: flex; gap: 7px;
    margin-top: auto; padding-top: 6px;
  }

  .pc-btn-detail {
    width: 34px; height: 34px; flex-shrink: 0;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.25);
    text-decoration: none;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }
  .pc-btn-detail:hover {
    background: rgba(255,255,255,0.07);
    color: rgba(255,255,255,0.7);
    border-color: rgba(255,255,255,0.12);
  }

  .pc-btn-cart {
    flex: 1; height: 34px;
    border-radius: 8px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 12px; font-weight: 700;
    letter-spacing: 0.01em;
    cursor: pointer;
    border: none;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    transition: filter 0.15s, background 0.2s, color 0.2s, border-color 0.2s;
    white-space: nowrap;
  }

  .pc-btn-cart.st-ok {
    background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
    color: #fff;
    box-shadow: 0 2px 12px rgba(108,63,200,0.25);
  }
  .pc-btn-cart.st-ok:hover:not(:disabled) { filter: brightness(1.1); }
  .pc-btn-cart.st-ok:active:not(:disabled) { filter: brightness(0.95); transform: scale(0.98); }

  .pc-btn-cart.st-in-cart {
    background: rgba(74,222,128,0.07);
    border: 1px solid rgba(74,222,128,0.16);
    color: #4ADE80;
  }
  .pc-btn-cart.st-in-cart:hover:not(:disabled) { background: rgba(74,222,128,0.12); }

  .pc-btn-cart.st-added {
    background: rgba(74,222,128,0.07);
    border: 1px solid rgba(74,222,128,0.16);
    color: #4ADE80;
    cursor: default;
  }

  .pc-btn-cart.st-out {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    color: rgba(255,255,255,0.15);
    cursor: not-allowed;
  }

  /* Spinner */
  .pc-spinner {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(255,255,255,0.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: pc-spin 0.7s linear infinite;
    display: inline-block;
  }

  /* Check pop */
  .pc-check-pop {
    display: inline-flex;
    animation: pc-check 0.3s ease both;
  }

  /* Disabled state */
  .pc-btn-cart:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* ══════════════════════════════════════════════════════════
     MOBILE : Layout horizontal (≤ 640px)
  ══════════════════════════════════════════════════════════ */
  @media (max-width: 640px) {

    .pc-wrap {
      border-radius: 10px;
      animation-delay: 0ms !important;
    }

    /* Carte horizontale */
    .pc-inner {
      flex-direction: row;
      align-items: stretch;
      min-height: 112px;
    }

    /* Miniature carrée fixe à gauche */
    .pc-thumb {
      width: 150px;
      min-width: 112px;
      aspect-ratio: unset;
      height: auto;
      max-height: 150px;
      align-self: stretch;
      border-radius: 13px;
      border-right: 1px solid rgba(255,255,255,0.05);
    }

    .pc-img-zoom { transform: scale(1.04); }

    /* Rating badge sur mobile */
    .pc-rating-badge {
      top: 6px;
      left: 6px;
      padding: 2px 6px;
      font-size: 9px;
    }

    .pc-digital-badge {
      bottom: 6px;
      left: 6px;
      padding: 2px 6px 2px 5px;
      font-size: 8px;
    }

    .pc-promo-badge {
      bottom: 6px;
      right: 6px;
      font-size: 9px;
      padding: 2px 5px;
    }

    /* Quick-view désactivé sur mobile (tap = navigation) */
    .pc-overlay { display: none !important; }

    /* Body compact */
    .pc-body {
      padding: 9px 12px 10px;
      gap: 4px;
      justify-content: space-between;
      flex: 1;
      min-width: 0;
    }

    .pc-category {
      font-size: 8px;
      letter-spacing: 0.07em;
    }

    .pc-name {
      font-size: 12.5px;
      -webkit-line-clamp: 2;
      letter-spacing: -0.01em;
      line-height: 1.25;
    }

    .pc-desc {
      display: block;
      font-size: 10px;
      -webkit-line-clamp: 2;
    }

    .pc-divider { margin: 1px 0; }

    .pc-price-barred {
      font-size: 13px;
    }
    .pc-currency-barred {
      font-size: 9px;
    }

    .pc-price {
      font-size: 19px;
    }
    .pc-currency {
      font-size: 10.5px;
    }

    .pc-stock-badge__inner {
      font-size: 8px;
      padding: 2px 6px;
    }

    .pc-cta {
      gap: 5px;
      padding-top: 3px;
      margin-top: 0;
    }
    .pc-btn-detail { display: none; }
    .pc-btn-cart {
      height: 29px;
      font-size: 11px;
      border-radius: 7px;
      gap: 5px;
    }
    .pc-spinner {
      width: 10px; height: 10px;
    }
    .pc-error {
      font-size: 9px;
      padding: 3px 6px;
    }
    .pc-rating-inline {
      font-size: 9px;
    }
  }

  /* ========== STYLES BOTTOM SHEET MODAL ========== */
  .drawer-overlay-pro {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(8px);
    z-index: 2000;
  }
  .drawer-content-pro {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #ffffff;
    border-top-left-radius: 28px;
    border-top-right-radius: 28px;
    z-index: 2001;
    outline: none;
    max-height: 85vh;
    overflow-y: auto;
    box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.08);
  }
  .drawer-handle-pro {
    width: 40px;
    height: 4px;
    background: #e0e0e0;
    border-radius: 4px;
    margin: 14px auto 0;
  }
  .drawer-inner-pro {
    padding: 24px 20px 32px;
  }
  .product-summary {
    display: flex;
    gap: 16px;
    margin-bottom: 28px;
  }
  .product-image {
    width: 80px;
    height: 80px;
    object-fit: cover;
    border-radius: 16px;
    background: #f5f5f5;
  }
  .product-info {
    flex: 1;
  }
  .product-title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 6px;
    color: #1a1a1a;
  }
  .product-rating {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .product-rating .stars {
    display: flex;
    gap: 2px;
  }
  .review-count {
    font-size: 11px;
    color: #888;
    font-family: 'DM Mono', monospace;
  }
  .product-desc {
    font-size: 13px;
    color: #666;
    margin-bottom: 8px;
    line-height: 1.4;
  }
  .product-price-row {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  .product-price-barred {
    font-size: 15px;
    font-weight: 500;
    color: #aaa;
  }
  .product-price-barred__num {
    text-decoration: line-through;
  }
  .product-price {
    font-size: 24px;
    font-weight: 800;
    color: #DE6936;
  }
  .quantity-section {
    margin-bottom: 28px;
  }
  .quantity-label {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #888;
    margin-bottom: 12px;
  }
  .quantity-controls {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .qty-btn {
    width: 44px;
    height: 44px;
    border-radius: 44px;
    background: #f0f0f0;
    border: none;
    color: #1a1a1a;
    cursor: pointer;
    transition: background 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .qty-btn:hover:not(:disabled) {
    background: #e0e0e0;
  }
  .qty-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .qty-value {
    font-size: 22px;
    font-weight: 500;
    min-width: 40px;
    text-align: center;
    color: #1a1a1a;
  }
  .stock-info {
    font-size: 12px;
    color: #888;
    margin-left: 8px;
  }
  .add-to-cart-btn-pro {
    width: 100%;
    height: 52px;
    background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
    border: none;
    border-radius: 28px;
    font-size: 16px;
    font-weight: 700;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: opacity 0.2s;
  }
  .add-to-cart-btn-pro:active {
    transform: scale(0.98);
  }
  .add-to-cart-btn-pro:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .spinner-small {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
`

// Export des icônes pour compatibilité
export { ShoppingCart as IconCart, Eye as IconEye, ExternalLink as IconExternalLink, Check as IconCheck, AlertTriangle as IconWarn }