export default function TicketPriorityBadge({ priority }) {
  if (!priority) return null

  const getPriorityStyle = () => {
    switch (priority.nom) {
      case 'urgente': return { bg: 'rgba(239,68,68,0.1)', color: '#EF4444' }
      case 'haute': return { bg: 'rgba(249,115,22,0.1)', color: '#F97316' }
      case 'normale': return { bg: 'rgba(43,111,232,0.1)', color: '#2B6FE8' }
      case 'basse': return { bg: 'rgba(107,114,128,0.1)', color: '#9CA3AF' }
      default: return { bg: 'rgba(255,255,255,0.1)', color: '#fff' }
    }
  }

  const style = getPriorityStyle()

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '2px 8px',
      borderRadius: 4,
      fontSize: 10,
      fontWeight: 600,
      fontFamily: 'Space Mono, monospace',
      background: style.bg,
      color: style.color,
      border: '1px solid transparent',
    }}>
      {priority.nom.toUpperCase()}
    </span>
  )
}