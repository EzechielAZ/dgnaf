import { Link } from 'react-router-dom'
import TicketStatusBadge from './TicketStatusBadge'
import TicketPriorityBadge from './TicketPriorityBadge'
import s from '../styles/support.module.css'

export default function TicketCard({ ticket, index = 0, isAdmin = false }) {
  const date = new Date(ticket.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
  const count = (ticket.messages || []).filter(m => isAdmin || !m.is_internal).length

  return (
    <Link
      to={`/support/ticket/${ticket.id}`}
      className={s.card}
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className={s.cardTop}>
        <div className={s.cardTags}>
          <TicketStatusBadge status={ticket.status} />
          {ticket.priority && <TicketPriorityBadge priority={ticket.priority} />}
          {ticket.is_urgent && <span className={`${s.urgentMark} ${s.inline}`}><svg className={s.ico} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg> Prioritaire</span>}
        </div>
        {ticket.numero && <span className={s.ref}>{ticket.numero}</span>}
      </div>

      <h3 className={s.cardTitle}>{ticket.sujet}</h3>
      {ticket.description && <p className={s.cardText}>{ticket.description}</p>}

      <div className={s.cardMeta}>
        <span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
          {date}
        </span>
        {ticket.category && <span><svg className={s.ico} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1" /></svg> {ticket.category.nom}</span>}
        {count > 0 && (
          <span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
            {count}
          </span>
        )}
      </div>
    </Link>
  )
}
