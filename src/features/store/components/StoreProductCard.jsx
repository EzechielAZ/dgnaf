import { buildShopUrl } from '../lib/urls'

const fmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })

export default function StoreProductCard({ product }) {
  return (
    <a href={`${buildShopUrl(product.shop.slug)}produit/${product.id}`} style={{ display: 'block', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden', textDecoration: 'none', color: 'inherit' }}>
      <div style={{ aspectRatio: '1/1', background: '#F3F4F6' }}>
        {product.image_principale && <img src={product.image_principale} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      </div>
      <div style={{ padding: 14 }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{product.nom}</h3>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#6B7280' }}>{product.shop.nom}</p>
        <p style={{ margin: '8px 0 0', fontSize: 15, fontWeight: 800 }}>{fmt.format(Math.round(product.prix_vente))} F</p>
      </div>
    </a>
  )
}