// features/ecommerce/pages/ProductMarketingPage.jsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../../shared/lib/supabase'
import { ChevronLeft, Package } from 'lucide-react'
import ProductMarketingResources from '../components/ProductMarketing/ProductMarketingResources'

export default function ProductMarketingPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!productId) return
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id, nom, slug, image_principale')
        .eq('id', productId)
        .single()
      if (error) {
        setError(error.message)
      } else {
        setProduct(data)
      }
      setLoading(false)
    }
    fetchProduct()
  }, [productId])

  if (loading) {
    return (
      <div className="pm-page-loading">
        <div className="pm-spinner" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="pm-page-error">
        <p>Produit introuvable ou erreur de chargement.</p>
        <Link to="/boutique" className="pm-back-link">Retour à la boutique</Link>
      </div>
    )
  }

  return (
    <div className="pm-page">
      <div className="pm-page-header">
        <button className="pm-back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={20} />
        </button>
        <div className="pm-page-title">
          <Package size={18} />
          <h1>Ressources marketing</h1>
        </div>
      </div>

      <div className="pm-product-info">
        {product.image_principale && (
          <img src={product.image_principale} alt={product.nom} className="pm-product-img" />
        )}
        <div>
          <p className="pm-product-label">Produit</p>
          <h2 className="pm-product-name">{product.nom}</h2>
          <Link to={`/produit/${product.id}`} className="pm-product-link">
            Voir la fiche produit
          </Link>
        </div>
      </div>

      <ProductMarketingResources productId={product.id} />

      <style>{`
        .pm-page {
          max-width: 800px;
          margin: 0 auto;
          padding: 24px 20px;
        }
        .pm-page-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }
        .pm-back-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #fff;
          transition: background 0.2s;
        }
        .pm-back-btn:hover {
          background: rgba(255,255,255,0.1);
        }
        .pm-page-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #fff;
        }
        .pm-page-title h1 {
          font-size: 20px;
          font-weight: 700;
          margin: 0;
        }
        .pm-product-info {
          display: flex;
          gap: 16px;
          padding: 20px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px;
          margin-bottom: 24px;
        }
        .pm-product-img {
          width: 64px;
          height: 64px;
          object-fit: cover;
          border-radius: 12px;
          background: #100D1E;
        }
        .pm-product-label {
          font-size: 11px;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .pm-product-name {
          font-size: 18px;
          font-weight: 700;
          margin: 4px 0 8px;
        }
        .pm-product-link {
          font-size: 12px;
          color: #DE6936;
          text-decoration: none;
        }
        .pm-product-link:hover {
          text-decoration: underline;
        }
        .pm-page-loading {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 50vh;
        }
        .pm-spinner {
          width: 32px;
          height: 32px;
          border: 2px solid rgba(255,255,255,0.1);
          border-top-color: #DE6936;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        .pm-page-error {
          text-align: center;
          padding: 60px 20px;
          color: rgba(255,255,255,0.5);
        }
        .pm-back-link {
          color: #DE6936;
          text-decoration: none;
          margin-top: 12px;
          display: inline-block;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}