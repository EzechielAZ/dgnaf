import { useState } from 'react'
import s from '../styles/support.module.css'

const formatSize = (n) => !n ? '' : n < 1048576 ? `${(n / 1024).toFixed(0)} Ko` : `${(n / 1048576).toFixed(1)} Mo`

function Attachment({ attachment }) {
  const [open, setOpen] = useState(false)
  const isImage = attachment.mime_type?.startsWith('image/')
  const size = formatSize(attachment.file_size)

  return (
    <>
      <button type="button" className={s.att} onClick={() => isImage ? setOpen(true) : window.open(attachment.file_path, '_blank', 'noopener')}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.4 11l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" /></svg>
        <span>{attachment.file_name}</span>
        {size && <em style={{ fontStyle: 'normal', opacity: 0.6 }}>{size}</em>}
      </button>
      {open && (
        <div className={`${s.overlay} ${s.overlayCenter}`} onClick={() => setOpen(false)}>
          <div className={s.preview} onClick={e => e.stopPropagation()}>
            <img src={attachment.file_path} alt={attachment.file_name} />
            <div className={s.previewName}>{attachment.file_name}</div>
          </div>
        </div>
      )}
    </>
  )
}

export default function TicketMessage({ message, isOwn = false }) {
  const time = new Date(message.created_at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const author = isOwn ? 'Vous' : (message.user?.role === 'admin' ? 'Support' : message.user?.nom_complet || 'Utilisateur')

  return (
    <div className={`${s.msg} ${isOwn ? s.msgOwn : s.msgOther} ${message.is_internal ? s.msgInternal : ''}`}>
      <div className={s.msgWho}>
        <b>{author}</b>
        {message.is_internal && <span>· Note interne</span>}
        <span>· {time}</span>
      </div>
      <div className={s.bubble}>{message.message}</div>
      {message.attachments?.length > 0 && (
        <div className={s.atts}>
          {message.attachments.map(a => <Attachment key={a.id} attachment={a} />)}
        </div>
      )}
    </div>
  )
}
