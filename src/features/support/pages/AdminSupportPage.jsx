import { useState, useEffect } from 'react'
import { useSupport } from '../hooks/useSupport'
import TicketCard from '../components/TicketCard'
import TicketFilters from '../components/TicketFilters'

export default function AdminSupportPage() {
  const { tickets, loading, error, loadTickets } = useSupport()
  const [filters, setFilters] = useState({})

  useEffect(() => {
    loadTickets(filters)
  }, [loadTickets, filters])

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status?.nom === 'ouvert').length,
    inProgress: tickets.filter(t => t.status?.nom === 'en_cours').length,
    resolved: tickets.filter(t => t.status?.nom === 'resolu').length
  }

  return (
    <>
      <style>{ADMIN_SUPPORT_CSS}</style>
      <div className="admin-support-root">
        <h1 className="admin-title">Gestion des tickets</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total tickets</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.open}</span>
            <span className="stat-label">Ouverts</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.inProgress}</span>
            <span className="stat-label">En cours</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.resolved}</span>
            <span className="stat-label">Résolus</span>
          </div>
        </div>

        <TicketFilters filters={filters} onChange={setFilters} showAgentFilter />

        <div className="tickets-grid">
          {tickets.map((ticket, i) => (
            <TicketCard key={ticket.id} ticket={ticket} index={i} />
          ))}
        </div>
      </div>
    </>
  )
}

const ADMIN_SUPPORT_CSS = `
  .admin-support-root {
    max-width: 1280px;
    margin: 0 auto;
    padding: 34px 28px;
    min-height: 100vh;
    background: #080610;
    color: #fff;
  }

  .admin-title {
    font-size: 28px;
    font-weight: 800;
    margin-bottom: 28px;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 28px;
  }

  .stat-card {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;
    color: #A78BFA;
    margin-bottom: 4px;
  }

  .stat-label {
    font-size: 12px;
    color: rgba(255,255,255,0.4);
  }

  @media (max-width: 768px) {
    .admin-support-root { padding: 24px 16px; }
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
  }
`