import s from '../styles/support.module.css'

const PRIORITY_META = {
  urgente: { label: 'Urgente', tone: 'red' },
  haute: { label: 'Haute', tone: 'orange' },
  normale: { label: 'Normale', tone: 'blue' },
  basse: { label: 'Basse', tone: 'gray' },
}

export default function TicketPriorityBadge({ priority }) {
  if (!priority) return null
  const meta = PRIORITY_META[priority.nom] || { label: priority.nom, tone: 'gray' }
  return <span className={`${s.badge} ${s.badgeFlat} ${s[`tone-${meta.tone}`]}`}>{meta.label}</span>
}
