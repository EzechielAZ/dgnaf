import { STATUS_META } from '../utils/status'
import s from '../styles/support.module.css'

export default function TicketStatusBadge({ status }) {
  if (!status) return null
  const meta = STATUS_META[status.nom] || { label: status.nom, tone: 'gray' }
  return <span className={`${s.badge} ${s[`tone-${meta.tone}`]}`}>{meta.label}</span>
}
