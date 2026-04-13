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

export default function AddToCart({ product, onAddToCart, onPromote }) {
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const navigate = useNavigate()

  const inStock = product.stock > 0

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