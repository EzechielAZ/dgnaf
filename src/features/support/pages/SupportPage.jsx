import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import TicketCard from '../components/TicketCard'
import TicketFilters from '../components/TicketFilters'

export default function SupportPage() {
  const { tickets, loading, error, loadTickets } = useSupport()
  const [filters, setFilters] = useState({})

  useEffect(() => {
    loadTickets(filters)
  }, [loadTickets, filters])

  const openTickets = tickets.filter(t => 
    !['resolu', 'ferme'].includes(t.status?.nom)
  )
  const closedTickets = tickets.filter(t => 
    ['resolu', 'ferme'].includes(t.status?.nom)
  )

  return (
    <>
      <style>{SUPPORT_PAGE_CSS}</style>
      <div className="support-root">
        <div className="support-header">
          <div>
            <h1 className="support-title">Support & Assistance</h1>
            <p className="support-subtitle">
              Besoin d'aide ? Consultez vos tickets ou créez une nouvelle demande
            </p>
          </div>
          <Link to="/support/nouveau" className="support-new-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Nouveau ticket
          </Link>
        </div>

        {/* Filtres */}
        <TicketFilters filters={filters} onChange={setFilters} />

        {/* Tickets ouverts */}
        <div className="tickets-section">
          <h2 className="section-title">
            Tickets ouverts
            <span className="section-count">{openTickets.length}</span>
          </h2>
          
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
            </div>
          ) : error ? (
            <div className="error-state">
              <p>{error}</p>
            </div>
          ) : openTickets.length === 0 ? (
            <div className="empty-state">
              <p>Aucun ticket ouvert</p>
            </div>
          ) : (
            <div className="tickets-grid">
              {openTickets.map((ticket, i) => (
                <TicketCard key={ticket.id} ticket={ticket} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* Tickets résolus/fermés */}
        {closedTickets.length > 0 && (
          <div className="tickets-section">
            <h2 className="section-title">
              Tickets résolus
              <span className="section-count">{closedTickets.length}</span>
            </h2>
            <div className="tickets-grid">
              {closedTickets.map((ticket, i) => (
                <TicketCard key={ticket.id} ticket={ticket} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

const SUPPORT_PAGE_CSS = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .support-root {
    max-width: 1280px;
    margin: 0 auto;
    padding: 34px 28px;
    min-height: 100vh;
    background: #080610;
    color: #fff;
  }

  .support-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .support-title {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.03em;
    margin-bottom: 6px;
  }

  .support-subtitle {
    font-size: 14px;
    color: rgba(255,255,255,0.4);
  }

  .support-new-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    border-radius: 10px;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s;
  }

  .support-new-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(108,63,200,0.3);
  }

  .tickets-section {
    margin-top: 32px;
  }

  .section-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 16px;
    color: rgba(255,255,255,0.9);
  }

  .section-count {
    font-size: 12px;
    font-weight: 600;
    background: rgba(108,63,200,0.15);
    color: #A78BFA;
    padding: 2px 8px;
    border-radius: 100px;
  }

  .tickets-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
  }

  .loading-state,
  .error-state,
  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 16px;
    color: rgba(255,255,255,0.3);
  }

  .spinner {
    width: 32px;
    height: 32px;
    border: 2px solid rgba(108,63,200,0.2);
    border-top-color: #6C3FC8;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @media (max-width: 768px) {
    .support-root { padding: 24px 16px; }
    .support-header { flex-direction: column; align-items: flex-start; gap: 16px; }
    .tickets-grid { grid-template-columns: 1fr; }
  }
`