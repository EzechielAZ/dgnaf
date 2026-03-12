export default function TicketStatusBadge({ status }) {
  if (!status) return null

  const getStatusStyle = () => {
    switch (status.nom) {
      case 'ouvert': return { bg: 'rgba(108,63,200,0.1)', color: '#A78BFA' }
      case 'en_cours': return { bg: 'rgba(43,111,232,0.1)', color: '#2B6FE8' }
      case 'en_attente': return { bg: 'rgba(249,115,22,0.1)', color: '#F97316' }
      case 'resolu': return { bg: 'rgba(74,222,128,0.1)', color: '#4ADE80' }
      case 'ferme': return { bg: 'rgba(107,114,128,0.1)', color: '#9CA3AF' }
      default: return { bg: 'rgba(255,255,255,0.1)', color: '#fff' }
    }
  }

  const style = getStatusStyle()

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '4px 10px',
      borderRadius: 100,
      fontSize: 11,
      fontWeight: 600,
      fontFamily: 'Space Mono, monospace',
      background: style.bg,
      color: style.color,
      border: '1px solid transparent',
    }}>
      <span style={{
        width: 6,
        height: 6,
        borderRadius: '50%',
        background: style.color,
      }} />
      {status.nom.toUpperCase()}
    </span>
  )
}