import { Link } from 'react-router-dom'
import { buildMainUrl } from '../lib/urls'

export default function StoreHeader() {
  return (
    <header style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '16px 32px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ fontSize: 18, fontWeight: 800, color: '#111', textDecoration: 'none' }}>
          AFRIGNITY Market
        </Link>
        <nav style={{ display: 'flex', gap: 20, fontSize: 14 }}>
          <Link to="/boutiques" style={{ color: '#111', textDecoration: 'none' }}>Boutiques</Link>
          <Link to="/produits" style={{ color: '#111', textDecoration: 'none' }}>Produits</Link>
          <Link to="/vendeur" style={{ color: '#7C4DEA', fontWeight: 700, textDecoration: 'none' }}>Espace vendeur</Link>
          <a href={buildMainUrl('/')} style={{ color: '#6B7280', textDecoration: 'none' }}>← Site principal</a>
        </nav>
      </div>
    </header>
  )
}