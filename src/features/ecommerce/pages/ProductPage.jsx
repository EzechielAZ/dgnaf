import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { useProducts } from '../hooks/useProducts'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import ProductDetail from '../components/ProductDetail/ProductDetail'
import { ArrowRight, ShoppingCart } from 'phosphor-react'
import { Drawer } from 'vaul'
import toast, { Toaster } from 'react-hot-toast'

// ─── SKELETON ────────────────────────────────────────────────────────────────
const ProductSkeleton = () => (
  <>
    <style>{`
      @keyframes sk-shimmer {
        0%   { background-position: -600px 0; }
        100% { background-position:  600px 0; }
      }
      .sk-bone {
        background: linear-gradient(
          90deg,
          rgba(255,255,255,0.04) 0px,
          rgba(108,63,200,0.10) 200px,
          rgba(255,255,255,0.04) 400px
        );
        background-size: 600px 100%;
        animation: sk-shimmer 1.6s ease-in-out infinite;
        border-radius: 4px;
      }
      .sk-root {
        background: #080610;
        min-height: 100vh;
        padding-top: 50px;
      }
      .sk-hero {
        width: 100%;
        height: clamp(260px, 52vw, 540px);
        border-radius: 0;
      }
      .sk-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 32px 24px 80px;
      }
      .sk-grid {
        display: grid;
        grid-template-columns: 1fr 380px;
        gap: 48px;
        align-items: start;
      }
      .sk-left { display: flex; flex-direction: column; gap: 24px; }
      .sk-thumbs { display: flex; gap: 10px; margin-bottom: 4px; }
      .sk-thumb { width: 72px; height: 72px; flex-shrink: 0; border-radius: 6px; }
      .sk-price { width: 160px; height: 38px; border-radius: 4px; }
      .sk-badge { width: 90px;  height: 22px; border-radius: 2px; margin-top: 12px; }
      .sk-meta  { width: 200px; height: 14px; border-radius: 3px; margin-top: 10px; }
      .sk-desc-header { display: flex; align-items: center; gap: 12px; margin: 32px 0 20px; }
      .sk-desc-line { flex: 1; height: 1px; background: rgba(255,255,255,0.05); }
      .sk-desc-label { width: 100px; height: 12px; border-radius: 3px; }
      .sk-desc-lines { display: flex; flex-direction: column; gap: 10px; }
      .sk-desc-line-full  { width: 100%; height: 14px; border-radius: 3px; }
      .sk-desc-line-mid   { width: 80%;  height: 14px; border-radius: 3px; }
      .sk-desc-line-short { width: 60%;  height: 14px; border-radius: 3px; }
      .sk-reviews { display: flex; flex-direction: column; gap: 16px; margin-top: 40px; }
      .sk-review-header { width: 180px; height: 18px; border-radius: 3px; }
      .sk-review-card {
        display: flex; gap: 14px; padding: 16px;
        border: 1px solid rgba(255,255,255,0.05); border-radius: 8px;
      }
      .sk-avatar { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; }
      .sk-review-body { flex: 1; display: flex; flex-direction: column; gap: 8px; }
      .sk-review-name  { width: 110px; height: 12px; border-radius: 3px; }
      .sk-review-stars { width: 80px;  height: 10px; border-radius: 3px; }
      .sk-review-text-l { width: 100%; height: 12px; border-radius: 3px; }
      .sk-review-text-s { width: 70%;  height: 12px; border-radius: 3px; }
      .sk-right { display: flex; flex-direction: column; gap: 18px; position: sticky; top: 70px; }
      .sk-product-name-l { width: 90%;  height: 22px; border-radius: 4px; }
      .sk-product-name-s { width: 60%;  height: 22px; border-radius: 4px; }
      .sk-stock   { width: 100px; height: 20px; border-radius: 10px; }
      .sk-divider { width: 100%; height: 1px; background: rgba(255,255,255,0.05); }
      .sk-tag     { width: 72px; height: 22px; border-radius: 2px; display: inline-block; }
      .sk-tags    { display: flex; gap: 8px; flex-wrap: wrap; }
      .sk-btn     { width: 100%; height: 48px; border-radius: 4px; margin-top: 8px; }
      .sk-btn-sm  { width: 100%; height: 38px; border-radius: 4px; }
      @media (max-width: 900px) {
        .sk-grid { grid-template-columns: 1fr; gap: 24px; }
        .sk-right { position: static; }
      }
      @media (max-width: 640px) {
        .sk-container { padding: 16px 14px 80px; }
        .sk-hero { height: 260px; }
        .sk-grid { gap: 20px; }
        .sk-thumb { width: 56px; height: 56px; }
      }
    `}</style>

    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 50, background: '#000',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
    }} />

    <div className="sk-root">
      <div className="sk-hero sk-bone" />
      <div className="sk-container">
        <div className="sk-grid">
          <div className="sk-left">
            <div className="sk-thumbs">
              {[...Array(5)].map((_, i) => <div key={i} className="sk-thumb sk-bone" />)}
            </div>
            <div>
              <div className="sk-price sk-bone" />
              <div className="sk-badge sk-bone" />
              <div className="sk-meta  sk-bone" />
              <div className="sk-meta  sk-bone" style={{ width: 140, marginTop: 8 }} />
            </div>
            <div>
              <div className="sk-desc-header">
                <div className="sk-desc-line" />
                <div className="sk-desc-label sk-bone" />
                <div className="sk-desc-line" />
              </div>
              <div className="sk-desc-lines">
                <div className="sk-desc-line-full  sk-bone" />
                <div className="sk-desc-line-full  sk-bone" />
                <div className="sk-desc-line-mid   sk-bone" />
                <div className="sk-desc-line-full  sk-bone" />
                <div className="sk-desc-line-short sk-bone" />
              </div>
            </div>
            <div className="sk-reviews">
              <div className="sk-review-header sk-bone" />
              {[...Array(2)].map((_, i) => (
                <div key={i} className="sk-review-card">
                  <div className="sk-avatar sk-bone" />
                  <div className="sk-review-body">
                    <div className="sk-review-name  sk-bone" />
                    <div className="sk-review-stars sk-bone" />
                    <div className="sk-review-text-l sk-bone" />
                    <div className="sk-review-text-s sk-bone" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="sk-right">
            <div className="sk-product-name-l sk-bone" />
            <div className="sk-product-name-s sk-bone" />
            <div className="sk-stock sk-bone" />
            <div className="sk-divider" />
            <div className="sk-tags">
              {[80, 100, 64, 90].map((w, i) => (
                <div key={i} className="sk-tag sk-bone" style={{ width: w }} />
              ))}
            </div>
            <div className="sk-btn    sk-bone" />
            <div className="sk-btn-sm sk-bone" />
          </div>
        </div>
      </div>
    </div>
  </>
)

// ─── BOTTOM SHEET ─────────────────────────────────────────────────────────────
const AddToCartSheet = ({ open, onOpenChange, product, onAddToCart, onBuyNow, navigate }) => {
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [buyingNow, setBuyingNow] = useState(false)

  const increment = () => { if (quantity < product.stock) setQuantity(q => q + 1) }
  const decrement = () => { if (quantity > 1) setQuantity(q => q - 1) }

  const handleAdd = async () => {
    setAdding(true)
    await onAddToCart(product, quantity)
    setAdding(false)
    onOpenChange(false)
    toast.success(`${product.nom} ajouté au panier !`, {
      duration: 3000,
      position: 'top-center',
      icon: <ShoppingCart size={18} weight="bold" />,
      style: {
        background: '#10b981',
        color: '#fff',
        borderRadius: '12px',
        fontFamily: 'Bricolage Grotesque, sans-serif',
        fontSize: '14px',
        fontWeight: '500',
        padding: '12px 20px',
        boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
      },
    })
  }

  const handleBuyNow = async () => {
    setBuyingNow(true)
    const result = await onBuyNow(product, quantity)
    setBuyingNow(false)
    if (result.success) {
      onOpenChange(false)
      navigate(`/checkout/${result.orderId}`)
    } else {
      toast.error(result.error || 'Erreur lors de l\'achat', {
        position: 'top-center',
        style: { borderRadius: '12px', fontFamily: 'Bricolage Grotesque, sans-serif' },
      })
    }
  }

  const thumbnail = product.primaryImage?.image_url || product.image_principale || ''
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(product.prix_vente)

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
                <p className="product-desc">
                  {product.description_courte || 'Découvrez ce produit exceptionnel'}
                </p>
                <div className="product-price">{formattedPrice} FCFA</div>
              </div>
            </div>

            <div className="quantity-section">
              <div className="quantity-label">QUANTITÉ</div>
              <div className="quantity-controls">
                <button onClick={decrement} disabled={quantity <= 1} className="qty-btn">−</button>
                <span className="qty-value">{quantity}</span>
                <button onClick={increment} disabled={quantity >= product.stock} className="qty-btn">+</button>
                <span className="stock-info">Stock : {product.stock}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={handleAdd} disabled={adding || buyingNow} className="add-to-cart-btn-pro">
                {adding ? <span className="spinner-small" /> : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                    </svg>
                    Ajouter au panier
                  </>
                )}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={adding || buyingNow}
                className="add-to-cart-btn-pro"
                style={{ background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)' }}
              >
                {buyingNow ? <span className="spinner-small" /> : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                    Acheter maintenant
                  </>
                )}
              </button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

// ─── PRODUCT PAGE ─────────────────────────────────────────────────────────────
export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthContext()

  const {
    currentProduct,
    productVideos,
    error,
    loadProduct,
    addToCart,
    buyNow,
    cart,
    reviews,
    reviewStats,
    loadingReviews,
    reviewPagination,
    userReviewVotes,
    loadReviews,
    submitReview,
    voteReview,
  } = useProducts()

  const [productLoading, setProductLoading] = useState(true)
  const [hasPurchased, setHasPurchased] = useState(false)
  const [purchaseOrderId, setPurchaseOrderId] = useState(null)
  const [showFab, setShowFab] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    setProductLoading(true)
    loadProduct(id).finally(() => setProductLoading(false))
  }, [id, loadProduct])

  useEffect(() => {
    if (!user?.id || !currentProduct?.id) return
    supabase
      .from('order_items')
      .select('id, order:order_id(id, user_id, payment_status)')
      .eq('product_id', currentProduct.id)
      .then(({ data }) => {
        const validItem = data?.find(item =>
          item.order?.payment_status === 'paye' &&
          item.order?.user_id === user.id
        )
        setHasPurchased(!!validItem)
        setPurchaseOrderId(validItem?.order?.id || null)
      })
  }, [user?.id, currentProduct?.id])

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setShowFab(!(currentScrollY > lastScrollY && currentScrollY > 100))
      setLastScrollY(currentScrollY)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  const handlePromote = () => {
    if (currentProduct?.id) navigate(`/produit/${currentProduct.id}/ressources-marketing`)
  }

  const handleBuyNowDirect = async () => {
    const result = await buyNow(currentProduct, 1)
    if (result.success) {
      navigate(`/checkout/${result.orderId}`)
    } else {
      toast.error(result.error || 'Erreur lors de l\'achat', {
        position: 'top-center',
        style: { borderRadius: '12px', fontFamily: 'Bricolage Grotesque, sans-serif' },
      })
    }
  }

  const isInCart = currentProduct && cart.some(item => item.product_id === currentProduct.id)
  const alreadyOwned = currentProduct?.is_unlock_product && hasPurchased

  const goToPurchasedContent = () => {
    navigate(purchaseOrderId ? `/commandes/${purchaseOrderId}` : '/commandes')
  }

  if (productLoading) return <ProductSkeleton />

  if (error || !currentProduct) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#080610',
        fontFamily: 'Bricolage Grotesque, sans-serif',
      }}>
        <div style={{ textAlign: 'center', color: 'rgba(239,68,68,0.7)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{ marginBottom: 16 }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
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
        .product-header {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 6px 12px !important;
          background: #000; backdrop-filter: none;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .header-btn {
          width: 38px; height: 38px;
          display: flex; align-items: center; justify-content: center;
          background: transparent; border: none; border-radius: 10px;
          cursor: pointer; transition: background 0.2s ease;
          color: rgba(255,255,255,0.7);
        }
        .header-btn:hover { background: rgba(255,255,255,0.08); color: #fff; }
        .header-group { display: flex; gap: 8px; }

        .floating-cart {
          position: fixed; bottom: 24px; left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          transition: transform 0.3s ease, opacity 0.3s ease;
          width: calc(100% - 48px); max-width: 440px;
        }
        .floating-cart.hide {
          transform: translateX(-50%) translateY(100px);
          opacity: 0; pointer-events: none;
        }
        .floating-actions { display: flex; gap: 10px; align-items: center; }

        .floating-cart-btn {
          flex: 1; height: 52px;
          background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none; border-radius: 28px;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 14px; font-weight: 700;
          color: #fff; letter-spacing: 0.01em;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(108, 63, 200, 0.4);
          transition: all 0.2s ease;
        }
        .floating-cart-btn.btn-green {
          background: linear-gradient(135deg, #16A34A 0%, #15803D 100%);
          box-shadow: 0 4px 20px rgba(22, 163, 74, 0.4);
        }
        .floating-cart-btn.continue-btn {
          background: linear-gradient(135deg, #2B6FE8 0%, #1a4fa8 100%);
          box-shadow: 0 4px 20px rgba(43, 111, 232, 0.4);
          animation: doubleShine 8s ease-in-out infinite;
          position: relative; overflow: hidden;
        }
        @keyframes doubleShine {
          0%, 100% { box-shadow: 0 4px 20px rgba(43,111,232,0.4); filter: brightness(1); }
          7%,  9%  { box-shadow: 0 0 28px 6px rgba(43,111,232,0.9); filter: brightness(1.25); }
          8%       { box-shadow: 0 0 32px 8px rgba(43,111,232,1);   filter: brightness(1.35); }
          15%, 17% { box-shadow: 0 0 28px 6px rgba(43,111,232,0.9); filter: brightness(1.25); }
          16%      { box-shadow: 0 0 32px 8px rgba(43,111,232,1);   filter: brightness(1.35); }
        }
        .floating-cart-btn:active { transform: scale(0.98); }
        .product-content { padding-top: 45px !important; }

        @media (max-width: 640px) {
          .product-header { padding: 10px 16px; }
          .header-btn { width: 34px; height: 34px; }
          .floating-cart { bottom: 16px; width: calc(100% - 32px); }
          .floating-cart-btn { height: 48px; font-size: 13px; }
          .product-content { padding-top: 56px; }
        }

        /* ── Bottom Sheet ── */
        .drawer-overlay-pro {
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(8px);
          z-index: 2000;
        }
        .drawer-content-pro {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: #ffffff;
          border-top-left-radius: 28px; border-top-right-radius: 28px;
          z-index: 2001; outline: none;
          max-height: 85vh; overflow-y: auto;
          box-shadow: 0 -4px 24px rgba(0,0,0,0.08);
        }
        .drawer-handle-pro {
          width: 40px; height: 4px;
          background: #e0e0e0; border-radius: 4px;
          margin: 14px auto 0;
        }
        .drawer-inner-pro { padding: 24px 20px 32px; }
        .product-summary { display: flex; gap: 16px; margin-bottom: 28px; }
        .product-image { width: 80px; height: 80px; object-fit: cover; border-radius: 16px; background: #f5f5f5; }
        .product-info { flex: 1; }
        .product-title { font-size: 18px; font-weight: 700; margin-bottom: 4px; color: #1a1a1a; }
        .product-desc { font-size: 13px; color: #666; margin-bottom: 8px; line-height: 1.4; }
        .product-price { font-size: 18px; font-weight: 700; color: #DE6936; }
        .quantity-section { margin-bottom: 28px; }
        .quantity-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #888; margin-bottom: 12px; }
        .quantity-controls { display: flex; align-items: center; gap: 20px; }
        .qty-btn {
          width: 44px; height: 44px; border-radius: 44px;
          background: #f0f0f0; border: none;
          font-size: 20px; font-weight: 500; color: #1a1a1a;
          cursor: pointer; transition: background 0.2s;
          display: flex; align-items: center; justify-content: center;
        }
        .qty-btn:hover:not(:disabled) { background: #e0e0e0; }
        .qty-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .qty-value { font-size: 22px; font-weight: 500; min-width: 40px; text-align: center; color: #1a1a1a; }
        .stock-info { font-size: 12px; color: #888; margin-left: 8px; }
        .add-to-cart-btn-pro {
          width: 100%; height: 52px;
          background: linear-gradient(135deg, #6C3FC8 0%, #2B6FE8 100%);
          border: none; border-radius: 28px;
          font-size: 16px; font-weight: 700; color: #fff;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          transition: opacity 0.2s, transform 0.1s;
          font-family: 'Bricolage Grotesque', sans-serif;
        }
        .add-to-cart-btn-pro:active { transform: scale(0.98); }
        .add-to-cart-btn-pro:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .spinner-small {
          width: 20px; height: 20px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff; border-radius: 50%;
          animation: spin 0.6s linear infinite;
          display: inline-block;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: { background: '#10b981', color: '#fff', borderRadius: '12px' },
        }}
      />

      <header className="product-header">
        <button className="header-btn" onClick={() => window.history.back()} aria-label="Retour">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="header-group">
          <button className="header-btn" aria-label="Sauvegarder">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
            </svg>
          </button>
          <button className="header-btn" aria-label="Ajouter aux favoris">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>
      </header>

      <div className="product-content">
        <ProductDetail
          product={currentProduct}
          videos={productVideos}
          hasPurchased={hasPurchased}
          onAddToCart={addToCart}
          reviews={reviews}
          reviewStats={reviewStats}
          loadingReviews={loadingReviews}
          reviewPagination={reviewPagination}
          userReviewVotes={userReviewVotes}
          onLoadReviews={loadReviews}
          onSubmitReview={submitReview}
          onVoteReview={voteReview}
          user={user}
        />
      </div>

      {/* ── Floating bar ── */}
      <div className={`floating-cart ${!showFab ? 'hide' : ''}`}>
        <div className="floating-actions">
          {alreadyOwned ? (
            <button
              className="floating-cart-btn continue-btn"
              onClick={goToPurchasedContent}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12l5 5L20 7" />
              </svg>
              Accéder à mon contenu
            </button>
          ) : isInCart ? (
            <button className="floating-cart-btn continue-btn" onClick={() => navigate('/panier')}>
              <ArrowRight size={18} weight="bold" />
              Continuer mon achat
            </button>
          ) : (
            <>
              <button className="floating-cart-btn" onClick={() => setSheetOpen(true)}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
                </svg>
                Panier
              </button>
              <button className="floating-cart-btn btn-green" onClick={handleBuyNowDirect}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12l5 5L20 7" />
                </svg>
                Acheter
              </button>
            </>
          )}
        </div>
      </div>

      <AddToCartSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        product={currentProduct}
        onAddToCart={addToCart}
        onBuyNow={buyNow}
        navigate={navigate}
      />
    </>
  )
}