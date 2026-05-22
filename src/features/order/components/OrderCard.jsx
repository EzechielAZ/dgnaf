// order/components/OrderCard.jsx
import { Link } from 'react-router-dom'

// ─── Helpers ─────────────────────────────────────────────────
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

const fmtAmount = (v) =>
  `${(Number(v) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} XOF`

// ─── Statut badge ─────────────────────────────────────────────
const STATUT_CFG = {
  en_attente: {
    label: 'En attente',
    color: 'rgba(253,186,116,0.85)',
    bg: 'rgba(249,115,22,0.1)',
    border: 'rgba(249,115,22,0.22)',
  },
  payee: {
    label: 'Payée',
    color: 'rgba(110,231,183,0.85)',
    bg: 'rgba(16,185,129,0.1)',
    border: 'rgba(16,185,129,0.22)',
  },
  expediee: {
    label: 'Expédiée',
    color: 'rgba(147,197,253,0.85)',
    bg: 'rgba(43,111,232,0.1)',
    border: 'rgba(43,111,232,0.22)',
  },
  annulee: {
    label: 'Annulée',
    color: 'rgba(252,165,165,0.85)',
    bg: 'rgba(239,68,68,0.1)',
    border: 'rgba(239,68,68,0.22)',
  },
}

const StatutBadge = ({ statut }) => {
  const c = STATUT_CFG[statut] || STATUT_CFG.en_attente
  return (
    <span style={{
      fontSize: 11,
      fontWeight: 500,
      letterSpacing: '0.04em',
      padding: '3px 10px',
      borderRadius: 100,
      color: c.color,
      background: c.bg,
      border: `1px solid ${c.border}`,
      whiteSpace: 'nowrap',
    }}>
      {c.label}
    </span>
  )
}

// ─── Miniature produit ────────────────────────────────────────
const Miniature = ({ src, nom }) => (
  <div style={{
    width: 38, height: 38,
    borderRadius: 8,
    flexShrink: 0,
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.09)',
    overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  }}>
    {src
      ? <img src={src} alt={nom || ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.5">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
        </svg>
    }
  </div>
)

// ─── OrderCard ────────────────────────────────────────────────
export default function OrderCard({ order, index = 0 }) {
  const { miniatures = [], itemCount = 0 } = order

  const productNames = order.order_items
    ?.map(i => i.nom_produit)
    .filter(Boolean)
    .join(', ')

  const MAX_VISIBLE = 3
  const visibleMiniatures = miniatures.slice(0, MAX_VISIBLE)
  const extra = itemCount - visibleMiniatures.length

  return (
    <>
      <style>{CSS}</style>
      <Link
        to={`/commandes/${order.id}`}
        className="oc-card"
        style={{ animationDelay: `${index * 60}ms` }}
      >
        {/* ── Header ── */}
        <div className="oc-header">
          <span className="oc-numero">{order.numero_commande || '—'}</span>
          <StatutBadge statut={order.statut} />
        </div>

        {/* ── Body ── */}
        <div className="oc-body">
          <p className="oc-title">
            {itemCount} article{itemCount > 1 ? 's' : ''}
          </p>
          {productNames && (
            <p className="oc-desc">
              {productNames.length > 60 ? productNames.slice(0, 60) + '…' : productNames}
            </p>
          )}
        </div>

        {/* ── Miniatures + montant ── */}
        <div className="oc-mid">
          <div className="oc-thumbs">
            {visibleMiniatures.map((m, i) => (
              <Miniature key={i} src={m.image_url} nom={m.nom} />
            ))}
            {extra > 0 && (
              <div className="oc-extra">+{extra}</div>
            )}
          </div>
          <span className="oc-total">{fmtAmount(order.total)}</span>
        </div>

        {/* ── Footer ── */}
        <div className="oc-footer">
          <span className="oc-date">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            {fmtDate(order.date_commande)}
          </span>
          <span className="oc-link">
            Voir le détail
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </span>
        </div>
      </Link>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────
const CSS = `
  @keyframes oc-up {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .oc-card {
    display: block;
    background: rgba(255,255,255,0.032);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    padding: 16px 20px;
    text-decoration: none;
    color: inherit;
    animation: oc-up 0.35s ease both;
    transition: border-color 0.25s, transform 0.25s;
  }

  .oc-card:hover {
    border-color: rgba(108,63,200,0.28);
    transform: translateY(-3px);
  }

  .oc-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .oc-numero {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--color-text-tertiary);
    letter-spacing: 0.04em;
  }

  .oc-body { margin-bottom: 14px; }

  .oc-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--color-text-primary);
    margin: 0 0 4px;
    line-height: 1.3;
  }

  .oc-desc {
    font-size: 12px;
    color: var(--color-text-secondary);
    margin: 0;
    line-height: 1.4;
  }

  .oc-mid {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }

  .oc-thumbs {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .oc-extra {
    width: 38px; height: 38px;
    border-radius: 8px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.09);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px;
    font-weight: 500;
    color: var(--color-text-secondary);
  }

  .oc-total {
    font-size: 17px;
    font-weight: 500;
    color: var(--color-text-primary);
  }

  .oc-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid rgba(255,255,255,0.06);
  }

  .oc-date {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: var(--color-text-tertiary);
  }

  .oc-link {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: var(--color-text-tertiary);
    transition: color 0.15s;
  }

  .oc-card:hover .oc-link { color: var(--color-text-primary); }
`