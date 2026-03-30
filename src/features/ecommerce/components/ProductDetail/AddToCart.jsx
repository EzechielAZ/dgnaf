// features/ecommerce/components/ProductDetail/AddToCart.js
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconMinus, IconPlus, IconCart, IconX } from './icons'

export default function AddToCart({ product, onAddToCart }) {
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

        <button
          className={`pd-cart-btn ${added ? 'pd-cart-added' : ''}`}
          onClick={handleAddToCart}
          disabled={adding || added}
        >
          {adding ? (
            <span className="pd-spinner" />
          ) : added ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
              Ajouté au panier
            </>
          ) : (
            <>
              <IconCart />
              Ajouter au panier
              {quantity > 1 && <span className="pd-cart-qty">× {quantity}</span>}
            </>
          )}
        </button>
      </div>
    </>
  )
}