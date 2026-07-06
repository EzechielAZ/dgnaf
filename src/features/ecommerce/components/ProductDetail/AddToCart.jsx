// features/ecommerce/components/ProductDetail/AddToCart.js
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconMinus, IconPlus, IconCart, IconX } from './icons'

// Icône mégaphone (promotion)
const IconMegaphone = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M2.5 5.5H1.5V8.5H2.5L6 10.5V3.5L2.5 5.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter"/>
    <path d="M6 5.5L11 3V11L6 8.5" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter"/>
    <path d="M8.5 6.5C9.1 6.5 9.5 7 9.5 7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square"/>
  </svg>
)

// Icône check (produit déjà possédé)
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter"/>
  </svg>
)

export default function AddToCart({ product, onAddToCart, onPromote, hasPurchased }) {
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const navigate = useNavigate()

  const inStock = product.stock > 0
  const alreadyOwned = product.is_unlock_product && hasPurchased

  const handleAddToCart = async () => {
    if (!inStock || adding) return
    setAdding(true)
    await onAddToCart(product, quantity)
    setAdding(false)
    setAdded(true)
    setTimeout(() => {
      setAdded(false)
      navigate('/boutique?added=true')
    }, 1200)
  }

  // Gestion du clic sur le bouton "Promouvoir"
  const handlePromote = () => {
    if (onPromote) {
      onPromote()
    } else {
      navigate(`/produit/${product.id}/ressources-marketing`)
    }
  }

  // Produit numérique déjà acheté : on bloque tout nouvel achat
  if (alreadyOwned) {
    return (
      <>
        <div className="pd-divider" />
        <button
          className="pd-cta-owned"
          onClick={() => navigate(`/mes-achats/${product.id}`)}
        >
          <IconCheck />
          <span>Déjà acheté — Accéder à mon contenu</span>
        </button>

        <style>{`
          .pd-cta-owned {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 14px 16px;
            background: rgba(16,185,129,0.12);
            border: 1px solid rgba(16,185,129,0.35);
            border-radius: 10px;
            color: #10b981;
            font-family: inherit;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.18s ease, border-color 0.18s ease;
          }
          .pd-cta-owned:hover {
            background: rgba(16,185,129,0.2);
            border-color: rgba(16,185,129,0.5);
          }
          .pd-cta-owned:active {
            transform: scale(0.99);
          }
        `}</style>
      </>
    )
  }

  if (!inStock) {
    return (
      <div className="pd-rupture">
        <IconX />
        <span>Produit en rupture de stock</span>
      </div>
    )
  }

  return (
    <>
      <div className="pd-divider" />
      <div className="pd-cta-block">
        <div className="pd-qty-row">
          <span className="pd-qty-label">Quantité</span>
          <div className="pd-qty-ctrl">
            <button
              className="pd-qty-btn"
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <IconMinus />
            </button>
            <span className="pd-qty-val">{quantity}</span>
            <button
              className="pd-qty-btn"
              onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
              disabled={quantity >= product.stock}
            >
              <IconPlus />
            </button>
          </div>
          <span className="pd-qty-max">max {product.stock}</span>
        </div>

       
      </div>
    </>
  )
}