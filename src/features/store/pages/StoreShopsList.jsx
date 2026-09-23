import usePublicShops from '../hooks/usePublicShops'
import ShopCard from '../components/ShopCard'

export default function StoreShopsList() {
  const { items, total, loading } = usePublicShops({ limit: 48 })

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 32px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 800 }}>Toutes les boutiques ({total})</h1>
      {loading ? <p>Chargement…</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginTop: 24 }}>
          {items.map((s) => <ShopCard key={s.id} shop={s} />)}
        </div>
      )}
    </div>
  )
}