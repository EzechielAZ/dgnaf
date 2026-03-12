import { Link } from 'react-router-dom'
import TicketStatusBadge from './TicketStatusBadge'
import TicketPriorityBadge from './TicketPriorityBadge'

export default function TicketCard({ ticket, index = 0 }) {
  const date = new Date(ticket.created_at).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  const messageCount = ticket.messages?.length || 0

  return (
    <>
      <style>{TICKET_CARD_CSS}</style>
      <Link 
        to={`/support/ticket/${ticket.id}`}
        className="ticket-card"
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <div className="ticket-card-header">
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <TicketStatusBadge status={ticket.status} />
            {ticket.priority && <TicketPriorityBadge priority={ticket.priority} />}
          </div>
          <span className="ticket-number">{ticket.numero}</span>
        </div>

        <h3 className="ticket-title">{ticket.sujet}</h3>
        
        <p className="ticket-preview">
          {ticket.description?.slice(0, 100)}
          {ticket.description?.length > 100 && '...'}
        </p>

        <div className="ticket-footer">
          <span className="ticket-date">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            {date}
          </span>
          
          {messageCount > 0 && (
            <span className="ticket-messages">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
              {messageCount} message{messageCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </Link>
    </>
  )
}

const TICKET_CARD_CSS = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .ticket-card {
    display: block;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 20px;
    text-decoration: none;
    color: inherit;
    animation: fadeUp 0.4s ease both;
    transition: border-color 0.2s, background 0.2s;
  }

  .ticket-card:hover {
    background: rgba(255,255,255,0.03);
    border-color: rgba(108,63,200,0.3);
  }

  .ticket-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }

  .ticket-number {
    font-size: 11px;
    font-family: 'Space Mono', monospace;
    color: rgba(255,255,255,0.3);
    letter-spacing: 0.02em;
  }

  .ticket-title {
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 8px;
    line-height: 1.3;
  }

  .ticket-preview {
    font-size: 12px;
    color: rgba(255,255,255,0.4);
    line-height: 1.5;
    margin-bottom: 16px;
  }

  .ticket-footer {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 11px;
    color: rgba(255,255,255,0.25);
  }

  .ticket-date, .ticket-messages {
    display: flex;
    align-items: center;
    gap: 4px;
  }
`