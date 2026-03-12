import { useState } from 'react'
import { useAuth } from '../../../features/auth/hooks/useAuth'

const FileAttachment = ({ attachment }) => {
  const [showPreview, setShowPreview] = useState(false)

  const isImage = attachment.mime_type?.startsWith('image/')
  const fileSize = attachment.file_size 
    ? (attachment.file_size / 1024).toFixed(1) + ' KB'
    : ''

  const handleClick = () => {
    if (isImage) {
      setShowPreview(true)
    } else {
      window.open(attachment.file_path, '_blank')
    }
  }

  return (
    <>
      <button
        className="message-attachment"
        onClick={handleClick}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
        </svg>
        <span className="attachment-name">{attachment.file_name}</span>
        {fileSize && <span className="attachment-size">{fileSize}</span>}
      </button>

      {showPreview && isImage && (
        <div className="image-preview-overlay" onClick={() => setShowPreview(false)}>
          <div className="image-preview">
            <img src={attachment.file_path} alt={attachment.file_name} />
            <button className="close-preview" onClick={() => setShowPreview(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default function TicketMessage({ message, isOwn = false, onReply }) {
  const { user } = useAuth()
  const [showReplyInput, setShowReplyInput] = useState(false)

  const date = new Date(message.created_at).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <>
      <style>{TICKET_MESSAGE_CSS}</style>
      <div className={`message-container ${isOwn ? 'own' : ''} ${message.is_internal ? 'internal' : ''}`}>
        <div className="message-bubble">
          <div className="message-header">
            <div className="message-author">
              <span className="author-name">{message.user?.nom_complet || 'Utilisateur'}</span>
              {message.user?.role === 'admin' && (
                <span className="admin-badge">Support</span>
              )}
              {message.is_internal && (
                <span className="internal-badge">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                  Interne
                </span>
              )}
            </div>
            <span className="message-time">{date}</span>
          </div>

          <div className="message-content">
            <p>{message.message}</p>
          </div>

          {message.attachments && message.attachments.length > 0 && (
            <div className="message-attachments">
              {message.attachments.map(att => (
                <FileAttachment key={att.id} attachment={att} />
              ))}
            </div>
          )}

          {onReply && !message.is_internal && (
            <button
              className="message-reply-btn"
              onClick={() => setShowReplyInput(!showReplyInput)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
              Répondre
            </button>
          )}
        </div>

        {showReplyInput && onReply && (
          <div className="reply-input">
            <textarea
              placeholder="Écrivez votre réponse..."
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  onReply(message.id, e.target.value)
                  setShowReplyInput(false)
                }
              }}
            />
            <button onClick={() => setShowReplyInput(false)}>Annuler</button>
          </div>
        )}
      </div>
    </>
  )
}

const TICKET_MESSAGE_CSS = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .message-container {
    animation: fadeIn 0.3s ease both;
  }

  .message-bubble {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 12px;
    padding: 16px;
    transition: border-color 0.2s;
  }

  .own .message-bubble {
    background: rgba(108,63,200,0.08);
    border-color: rgba(108,63,200,0.2);
  }

  .internal .message-bubble {
    background: rgba(249,115,22,0.05);
    border-color: rgba(249,115,22,0.15);
  }

  .message-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .message-author {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .author-name {
    font-size: 13px;
    font-weight: 600;
    color: rgba(255,255,255,0.9);
  }

  .admin-badge {
    font-size: 9px;
    font-weight: 600;
    padding: 2px 6px;
    background: rgba(108,63,200,0.15);
    border: 1px solid rgba(108,63,200,0.25);
    border-radius: 4px;
    color: #A78BFA;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
  }

  .internal-badge {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 9px;
    font-weight: 600;
    padding: 2px 6px;
    background: rgba(249,115,22,0.15);
    border: 1px solid rgba(249,115,22,0.25);
    border-radius: 4px;
    color: #F97316;
    font-family: 'Space Mono', monospace;
    letter-spacing: 0.04em;
  }

  .message-time {
    font-size: 11px;
    color: rgba(255,255,255,0.3);
    font-family: 'Space Mono', monospace;
  }

  .message-content {
    font-size: 13px;
    line-height: 1.6;
    color: rgba(255,255,255,0.8);
    white-space: pre-wrap;
  }

  .message-attachments {
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .message-attachment {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 6px;
    color: rgba(255,255,255,0.6);
    font-size: 11px;
    cursor: pointer;
    transition: background 0.15s;
    width: fit-content;
  }

  .message-attachment:hover {
    background: rgba(108,63,200,0.1);
    border-color: rgba(108,63,200,0.2);
  }

  .attachment-name {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .attachment-size {
    font-size: 10px;
    color: rgba(255,255,255,0.3);
    font-family: 'Space Mono', monospace;
  }

  .message-reply-btn {
    margin-top: 10px;
    padding: 6px 12px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.4);
    font-size: 11px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: color 0.15s;
  }

  .message-reply-btn:hover {
    color: #A78BFA;
  }

  .reply-input {
    margin-top: 12px;
    margin-left: 20px;
    display: flex;
    gap: 8px;
  }

  .reply-input textarea {
    flex: 1;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    padding: 8px 12px;
    color: #fff;
    font-size: 12px;
    resize: vertical;
  }

  .reply-input textarea:focus {
    outline: none;
    border-color: #6C3FC8;
  }

  .reply-input button {
    padding: 0 12px;
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.2);
    border-radius: 6px;
    color: #F87171;
    font-size: 11px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .reply-input button:hover {
    background: rgba(239,68,68,0.15);
  }

  /* Image preview */
  .image-preview-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.9);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .image-preview {
    position: relative;
    max-width: 90vw;
    max-height: 90vh;
  }

  .image-preview img {
    max-width: 100%;
    max-height: 90vh;
    object-fit: contain;
  }

  .close-preview {
    position: absolute;
    top: -40px;
    right: 0;
    width: 32px;
    height: 32px;
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 8px;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-preview:hover {
    background: rgba(239,68,68,0.3);
  }
`