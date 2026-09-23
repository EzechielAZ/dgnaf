import { buildShopUrl } from '../lib/urls'

export default function ShopCard({ shop }) {
  return (
    <a href={buildShopUrl(shop.slug)} style={{ display: 'block', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20, textDecoration: 'none', color: 'inherit' }}>
      {shop.logo_url
        ? <img src={shop.logo_url} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }} />
        : <div style={{ width: 56, height: 56, borderRadius: 12, background: '#7C4DEA', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800 }}>{shop.nom[0]}</div>}
      <h3 style={{ margin: '12px 0 4px', fontSize: 15, fontWeight: 700 }}>{shop.nom}</h3>
      <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>{shop.primary_category_nom} · {shop.products_count} produits</p>
    </a>
  )
}