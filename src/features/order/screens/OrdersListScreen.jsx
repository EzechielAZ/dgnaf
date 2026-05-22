import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useOrders } from '../hooks/useOrders'
import OrderCard from '../components/OrderCard'

// ─── Skeleton ─────────────────────────────────────────────────
const OrderCardSkeleton = () => (
  <div className="ols-skeleton">
    <div className="ols-sk-row">
      <div className="ols-sk-line" style={{ width: 120 }} />
      <div className="ols-sk-badge" />
    </div>
    <div className="ols-sk-line" style={{ width: '60%', marginBottom: 14 }} />
    <div className="ols-sk-row" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {[0,1,2].map(i => <div key={i} className="ols-sk-thumb" />)}
      </div>
      <div className="ols-sk-line" style={{ width: 80 }} />
    </div>
    <div className="ols-sk-line" style={{ width: '40%' }} />
  </div>
)

// ─── Empty state ──────────────────────────────────────────────
const EmptyState = () => (
  <div className="ols-empty">
    <div className="ols-empty-icon">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.5">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
    </div>
    <p className="ols-empty-title">Aucune commande</p>
    <p className="ols-empty-sub">Vos commandes apparaîtront ici une fois passées.</p>
    <Link to="/shop" className="ols-empty-btn">Découvrir les produits</Link>
  </div>
)

// ─── OrdersListScreen ─────────────────────────────────────────
export default function OrdersListScreen() {
  const { orders, loading, error, loadOrders } = useOrders()

  useEffect(() => { loadOrders() }, [loadOrders])

  return (
    <>
      <style>{CSS}</style>
      <div className="ols-root">
        <div className="ols-main">

          {/* ── Header ── */}
          <div className="ols-top">
            <div>
              <p className="ols-eyebrow">Historique</p>
              <h1 className="ols-title">Mes commandes</h1>
            </div>
            <button className="ols-refresh" onClick={loadOrders} title="Rafraîchir">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 4v6h-6M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
              </svg>
            </button>
          </div>

          <div className="ols-sep" />

          {/* ── Contenu ── */}
          {error ? (
            <div className="ols-error">
              <p>{error}</p>
              <button className="ols-retry" onClick={loadOrders}>Réessayer</button>
            </div>
          ) : loading ? (
            <div className="ols-list">
              {[0,1,2].map(i => <OrderCardSkeleton key={i} />)}
            </div>
          ) : orders.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="ols-list">
              {orders.map((order, i) => (
                <OrderCard key={order.id} order={order} index={i} />
              ))}
            </div>
          )}

        </div>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @keyframes ols-up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ols-shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }

  .ols-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .ols-main {
    max-width: 720px;
    margin: 0 auto;
    padding: 34px 28px 64px;
  }

  .ols-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 16px;
    animation: ols-up 0.35s ease both;
  }

  .ols-eyebrow {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: rgba(255,255,255,0.26);
    letter-spacing: 0.04em;
    margin-bottom: 5px;
  }

  .ols-title {
    font-size: 25px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.035em;
    line-height: 1;
  }

  .ols-refresh {
    width: 32px; height: 32px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: rgba(255,255,255,0.28);
    margin-top: 18px;
    transition: background 0.15s, color 0.15s;
  }
  .ols-refresh:hover { background: rgba(255,255,255,0.07); color: #fff; }
  .ols-refresh:active { transform: rotate(180deg); transition: transform 0.4s ease; }

  .ols-sep {
    height: 1px;
    background: rgba(255,255,255,0.04);
    margin-bottom: 24px;
  }

  .ols-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: ols-up 0.4s ease both;
  }

  /* ── Skeleton ── */
  .ols-skeleton {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 16px 20px;
  }

  .ols-sk-line {
    height: 10px;
    border-radius: 4px;
    margin-bottom: 10px;
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
    background-size: 400px 100%;
    animation: ols-shimmer 1.4s ease infinite;
  }

  .ols-sk-badge {
    width: 60px; height: 22px;
    border-radius: 100px;
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
    background-size: 400px 100%;
    animation: ols-shimmer 1.4s ease infinite;
  }

  .ols-sk-thumb {
    width: 38px; height: 38px;
    border-radius: 8px;
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
    background-size: 400px 100%;
    animation: ols-shimmer 1.4s ease infinite;
  }

  .ols-sk-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  /* ── Empty ── */
  .ols-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 60px 24px;
    animation: ols-up 0.4s ease both;
  }

  .ols-empty-icon {
    width: 56px; height: 56px;
    border-radius: 16px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
  }

  .ols-empty-title {
    font-size: 16px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 8px;
  }

  .ols-empty-sub {
    font-size: 13px;
    color: rgba(255,255,255,0.35);
    margin-bottom: 24px;
    max-width: 280px;
    line-height: 1.5;
  }

  .ols-empty-btn {
    display: inline-flex;
    align-items: center;
    padding: 9px 20px;
    background: linear-gradient(130deg, #5B2FB5, #2457C5);
    border: none;
    border-radius: 10px;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: opacity 0.15s;
  }
  .ols-empty-btn:hover { opacity: 0.88; }

  /* ── Error ── */
  .ols-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 40px 24px;
    background: rgba(239,68,68,0.02);
    border: 1px solid rgba(239,68,68,0.08);
    border-radius: 14px;
    text-align: center;
    font-size: 12.5px;
    color: rgba(239,68,68,0.7);
  }

  .ols-retry {
    padding: 7px 16px;
    background: rgba(108,63,200,0.08);
    border: 1px solid rgba(108,63,200,0.18);
    border-radius: 7px;
    color: #A78BFA;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }
  .ols-retry:hover { background: rgba(108,63,200,0.14); }

  @media (max-width: 640px) {
    .ols-main { padding: 18px 14px 48px; }
    .ols-title { font-size: 20px; }
  }
`