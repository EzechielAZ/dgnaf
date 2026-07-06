import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useOrders } from '../hooks/useOrders'
import OrderTimeline from '../components/OrderTimeline'
import { supabase } from '../../../shared/lib/supabase'

// ─── Helpers ─────────────────────────────────────────────────
const fmtDate = (d) => d
  ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  : '—'

const fmtAmount = (v) =>
  `${(Number(v) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} XOF`

// ─── Statut badge ─────────────────────────────────────────────
const STATUT_CFG = {
  en_attente: { label: 'En attente', color: 'var(--color-text-warning)', bg: 'var(--color-background-warning)' },
  payee: { label: 'Payée', color: 'var(--color-text-success)', bg: 'var(--color-background-success)' },
  expediee: { label: 'Expédiée', color: 'var(--color-text-info)', bg: 'var(--color-background-info)' },
  annulee: { label: 'Annulée', color: 'var(--color-text-danger)', bg: 'var(--color-background-danger)' },
}

const StatutBadge = ({ statut }) => {
  const c = STATUT_CFG[statut] || STATUT_CFG.en_attente
  return (
    <span style={{
      fontSize: 11, fontWeight: 500,
      padding: '3px 10px', borderRadius: 100,
      color: c.color, background: c.bg,
    }}>
      {c.label}
    </span>
  )
}

// ─── Section wrapper ──────────────────────────────────────────
const Section = ({ title, children }) => (
  <div className="od-section">
    <h2 className="od-section-title">{title}</h2>
    <div className="od-sep" />
    {children}
  </div>
)

// ─── Skeleton ─────────────────────────────────────────────────
const DetailSkeleton = () => (
  <div className="od-skeleton">
    {[180, 120, 220, 160].map((w, i) => (
      <div key={i} className="od-sk-line" style={{ width: w, marginBottom: 16 }} />
    ))}
  </div>
)

// ─── OrderDetailScreen ────────────────────────────────────────
export default function OrderDetailScreen() {
  const { id } = useParams()
  const { currentOrder: order, loadingDetail, errorDetail, loadOrder, clearCurrentOrder } = useOrders()

  useEffect(() => {
    loadOrder(id)
    return () => clearCurrentOrder()
  }, [id, loadOrder, clearCurrentOrder])

  const handleDownload = async (item) => {
    const token = item.downloadToken
    if (!token) return

    try {
      // ⚠️ Nom du bucket à confirmer — supposé 'ebooks' pour l'instant
      const { data, error } = await supabase.storage
        .from('ebooks')
        .createSignedUrl(token.pdf_path, 60)

      if (error || !data?.signedUrl) {
        console.error('Erreur génération lien signé', error)
        return
      }

      window.open(data.signedUrl, '_blank')

      // Incrémente le compteur de téléchargements
      await supabase
        .from('download_tokens')
        .update({ download_count: token.download_count + 1 })
        .eq('id', token.id)

      // Recharge la commande pour refléter le nouveau compteur
      loadOrder(id)
    } catch (err) {
      console.error('Erreur téléchargement', err)
    }
  }
  const handleGenerateToken = async (item) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-download-token', {
        body: { order_id: order.id },
      })

      if (error || !data?.success) {
        console.error('Erreur génération token', error || data)
        return
      }

      // Recharge la commande pour récupérer le token fraîchement créé
      await loadOrder(id)
    } catch (err) {
      console.error('Erreur génération token', err)
    }
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="od-root">
        <div className="od-main">

          {/* ── Back ── */}
          <Link to="/commandes" className="od-back">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Mes commandes
          </Link>

          {errorDetail ? (
            <div className="od-error">{errorDetail}</div>
          ) : loadingDetail || !order ? (
            <DetailSkeleton />
          ) : (
            <>
              {/* ── Header ── */}
              <div className="od-header">
                <div className="od-header-left">
                  <span className="od-numero">{order.numero_commande}</span>
                  <h1 className="od-title">Détail de la commande</h1>
                </div>
                <StatutBadge statut={order.statut} />
              </div>

              <div className="od-meta">
                <span className="od-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {fmtDate(order.date_commande)}
                </span>
                {order.payment_reference && (
                  <span className="od-meta-item">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" />
                    </svg>
                    Réf. {order.payment_reference}
                  </span>
                )}
              </div>

              <div className="od-sep od-sep--top" />

              {/* ── Suivi ── */}
              <Section title="Suivi de commande">
                <div className="od-timeline-wrap">
                  <OrderTimeline
                    timeline={order.timeline}
                    annulee={order.statut === 'annulee'}
                    downloadableItems={order.order_items?.filter(i => i.product?.is_unlock_product) || []}
                    onDownload={handleDownload}
                    onGenerate={handleGenerateToken}
                  />
                </div>
              </Section>

              {/* ── Articles ── */}
              <Section title={`Articles (${order.order_items?.length || 0})`}>
                <div className="od-items">
                  {order.order_items?.map(item => (
                    <div key={item.id} className="od-item">
                      {/* Miniature */}
                      <div className="od-item-thumb">
                        {item.thumbnailUrl
                          ? <img src={item.thumbnailUrl} alt={item.nom_produit || ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5">
                            <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                          </svg>
                        }
                      </div>
                      {/* Info */}
                      <div className="od-item-info">
                        <p className="od-item-name">{item.nom_produit || item.product?.nom || '—'}</p>
                        {item.sku && <p className="od-item-sku">SKU {item.sku}</p>}
                      </div>
                      {/* Prix */}
                      <div className="od-item-right">
                        <span className="od-item-price">{fmtAmount(item.prix_unitaire * item.quantite)}</span>
                        <span className="od-item-qty">× {item.quantite}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              {/* ── Récapitulatif financier ── */}
              <Section title="Récapitulatif">
                <div className="od-recap">
                  <div className="od-recap-row">
                    <span className="od-recap-label">Sous-total</span>
                    <span className="od-recap-value">{fmtAmount(order.total - order.frais_livraison)}</span>
                  </div>
                  <div className="od-recap-row">
                    <span className="od-recap-label">Frais de livraison</span>
                    <span className="od-recap-value">
                      {Number(order.frais_livraison) === 0 ? 'Offerts' : fmtAmount(order.frais_livraison)}
                    </span>
                  </div>
                  <div className="od-sep" style={{ margin: '10px 0' }} />
                  <div className="od-recap-row od-recap-row--total">
                    <span>Total</span>
                    <span>{fmtAmount(order.total)}</span>
                  </div>
                </div>
              </Section>

              {/* ── Adresse de livraison ── */}
              {order.adresse_livraison && (
                <Section title="Adresse de livraison">
                  <div className="od-address">
                    {order.adresse_livraison.nom_complet && (
                      <p className="od-address-name">{order.adresse_livraison.nom_complet}</p>
                    )}
                    {order.adresse_livraison.adresse && (
                      <p className="od-address-line">{order.adresse_livraison.adresse}</p>
                    )}
                    {order.adresse_livraison.ville && (
                      <p className="od-address-line">{order.adresse_livraison.ville}</p>
                    )}
                    {order.adresse_livraison.telephone && (
                      <p className="od-address-tel">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.69 13a19.79 19.79 0 01-3.07-8.67A2 2 0 013.62 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L7.91 9.91a16 16 0 006.16 6.16l.95-.96a2 2 0 012.12-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
                        </svg>
                        {order.adresse_livraison.telephone}
                      </p>
                    )}
                    {order.adresse_livraison.instructions && (
                      <p className="od-address-notes">{order.adresse_livraison.instructions}</p>
                    )}
                  </div>
                </Section>
              )}

              {/* ── Notes ── */}
              {order.notes && (
                <Section title="Notes">
                  <p className="od-notes">{order.notes}</p>
                </Section>
              )}
            </>
          )}

        </div>
      </div>
    </>
  )
}

// ─── CSS ──────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;500;600;700;800&display=swap');

  @keyframes od-up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes od-shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }

  .od-root {
    font-family: 'Bricolage Grotesque', sans-serif;
    min-height: 100vh;
    background: #080610;
    color: #fff;
    background-image:
      linear-gradient(rgba(108,63,200,0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(108,63,200,0.022) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .od-main {
    max-width: 680px;
    margin: 0 auto;
    padding: 28px 28px 64px;
    animation: od-up 0.35s ease both;
  }

  /* ── Back ── */
  .od-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    color: rgba(255,255,255,0.35);
    text-decoration: none;
    margin-bottom: 24px;
    transition: color 0.15s;
  }
  .od-back:hover { color: rgba(255,255,255,0.7); }

  /* ── Header ── */
  .od-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 10px;
    gap: 12px;
  }

  .od-numero {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: rgba(255,255,255,0.25);
    letter-spacing: 0.04em;
    display: block;
    margin-bottom: 6px;
  }

  .od-title {
    font-size: 22px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .od-meta {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }

  .od-meta-item {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: rgba(255,255,255,0.3);
    font-family: 'Space Mono', monospace;
  }

  .od-sep--top { margin-bottom: 28px; }

  /* ── Section ── */
  .od-section { margin-bottom: 32px; }

  .od-section-title {
    font-size: 14px;
    font-weight: 700;
    color: rgba(255,255,255,0.5);
    letter-spacing: 0.02em;
    margin-bottom: 12px;
  }

  .od-sep {
    height: 1px;
    background: rgba(255,255,255,0.05);
    margin-bottom: 16px;
  }

  /* ── Timeline ── */
  .od-timeline-wrap {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 20px 20px 4px;
  }

  /* ── Items ── */
  .od-items {
    display: flex;
    flex-direction: column;
    gap: 2px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    overflow: hidden;
  }

  .od-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 18px;
    transition: background 0.13s;
  }
  .od-item:hover { background: rgba(255,255,255,0.02); }
  .od-item + .od-item { border-top: 1px solid rgba(255,255,255,0.04); }

  .od-item-thumb {
    width: 46px; height: 46px;
    border-radius: 10px;
    flex-shrink: 0;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    overflow: hidden;
    display: flex; align-items: center; justify-content: center;
  }

  .od-item-info { flex: 1; min-width: 0; }

  .od-item-name {
    font-size: 13px;
    font-weight: 500;
    color: rgba(255,255,255,0.8);
    margin-bottom: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .od-item-sku {
    font-size: 10.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.2);
  }

  .od-item-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
    flex-shrink: 0;
  }

  .od-item-price {
    font-size: 13px;
    font-weight: 600;
    color: #fff;
  }

  .od-item-qty {
    font-size: 10.5px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.25);
  }

  /* ── Récapitulatif ── */
  .od-recap {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 16px 18px;
  }

  .od-recap-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 0;
  }

  .od-recap-label { font-size: 13px; color: rgba(255,255,255,0.4); }
  .od-recap-value { font-size: 13px; color: rgba(255,255,255,0.6); }

  .od-recap-row--total {
    font-size: 15px;
    font-weight: 700;
    color: #fff;
  }

  /* ── Adresse ── */
  .od-address {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .od-address-name {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255,255,255,0.8);
  }

  .od-address-line {
    font-size: 13px;
    color: rgba(255,255,255,0.4);
  }

  .od-address-tel {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: rgba(255,255,255,0.4);
    margin-top: 4px;
  }

  .od-address-notes {
    font-size: 12px;
    color: rgba(255,255,255,0.25);
    font-style: italic;
    margin-top: 4px;
  }

  /* ── Notes ── */
  .od-notes {
    font-size: 13px;
    color: rgba(255,255,255,0.4);
    line-height: 1.6;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 14px 18px;
  }

  /* ── Skeleton ── */
  .od-skeleton { padding: 20px 0; }

  .od-sk-line {
    height: 12px;
    border-radius: 4px;
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
    background-size: 400px 100%;
    animation: od-shimmer 1.4s ease infinite;
  }

  /* ── Error ── */
  .od-error {
    padding: 24px;
    text-align: center;
    font-size: 13px;
    color: rgba(239,68,68,0.7);
    background: rgba(239,68,68,0.02);
    border: 1px solid rgba(239,68,68,0.08);
    border-radius: 14px;
  }

  @media (max-width: 640px) {
    .od-main { padding: 18px 14px 48px; }
    .od-title { font-size: 18px; }
  }
`