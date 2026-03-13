// ========== TICKET MESSAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useState } from 'react'
import { useAuth } from '../../../features/auth/hooks/useAuth'

// ── FileAttachment ─────────────────────────────────────────
function FileAttachment({ attachment }) {
  const [preview, setPreview] = useState(false)

  const isImage = attachment.mime_type?.startsWith('image/')
  const size = attachment.file_size
    ? attachment.file_size < 1024 * 1024
      ? (attachment.file_size / 1024).toFixed(1) + ' KB'
      : (attachment.file_size / (1024 * 1024)).toFixed(1) + ' MB'
    : null

  const handleClick = () => {
    if (isImage) setPreview(true)
    else window.open(attachment.file_path, '_blank')
  }

  return (
    <>
      <button className="tm-att" onClick={handleClick}>
        {isImage ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="M21 15l-5-5L5 21"/>
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
          </svg>
        )}
        <span className="tm-att-name">{attachment.file_name}</span>
        {size && <span className="tm-att-size">{size}</span>}
        <span className="tm-att-arrow">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </span>
      </button>

      {/* Image preview overlay */}
      {preview && isImage && (
        <div className="tm-overlay" onClick={() => setPreview(false)}>
          <div className="tm-preview" onClick={e => e.stopPropagation()}>
            <button className="tm-preview-close" onClick={() => setPreview(false)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <img src={attachment.file_path} alt={attachment.file_name} />
            <div className="tm-preview-name">{attachment.file_name}</div>
          </div>
        </div>
      )}
    </>
  )
}

// ── TicketMessage ──────────────────────────────────────────
export default function TicketMessage({ message, isOwn = false, onReply }) {
  const { user } = useAuth()
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyText, setReplyText] = useState('')

  const date = new Date(message.created_at).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  })

  const handleReply = () => {
    if (!replyText.trim()) return
    onReply(message.id, replyText)
    setReplyText('')
    setReplyOpen(false)
  }

  const isAdmin    = message.user?.role === 'admin'
  const isInternal = message.is_internal

  return (
    <>
      <style>{CSS}</style>
      <div className={`tm-root ${isOwn ? 'tm-own' : ''} ${isInternal ? 'tm-internal' : ''}`}>

        {/* Avatar */}
        <div className={`tm-avatar ${isAdmin ? 'tm-avatar-admin' : ''} ${isInternal ? 'tm-avatar-internal' : ''}`}>
          {(message.user?.nom_complet || '?').charAt(0).toUpperCase()}
        </div>

        <div className="tm-body">
          {/* Header */}
          <div className="tm-head">
            <div className="tm-author-row">
              <span className="tm-author">{message.user?.nom_complet || 'Utilisateur'}</span>
              {isAdmin && (
                <span className="tm-badge tm-badge-support">Support</span>
              )}
              {isInternal && (
                <span className="tm-badge tm-badge-internal">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                  Interne
                </span>
              )}
            </div>
            <span className="tm-time">{date}</span>
          </div>

          {/* Bubble */}
          <div className="tm-bubble">
            <p className="tm-text">{message.message}</p>

            {/* Attachments */}
            {message.attachments?.length > 0 && (
              <div className="tm-attachments">
                {message.attachments.map(att => (
                  <FileAttachment key={att.id} attachment={att} />
                ))}
              </div>
            )}
          </div>

          {/* Reply button */}
          {onReply && !isInternal && (
            <button
              type="button"
              className={`tm-reply-btn ${replyOpen ? 'tm-reply-btn-open' : ''}`}
              onClick={() => setReplyOpen(v => !v)}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
              Répondre
            </button>
          )}

          {/* Reply input */}
          {replyOpen && onReply && (
            <div className="tm-reply-wrap">
              <div className="tm-reply-input-wrap">
                <textarea
                  className="tm-reply-input"
                  placeholder="Votre réponse…"
                  rows={2}
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  autoFocus
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleReply()
                    }
                    if (e.key === 'Escape') setReplyOpen(false)
                  }}
                />
              </div>
              <div className="tm-reply-actions">
                <button
                  type="button"
                  className="tm-reply-cancel"
                  onClick={() => { setReplyOpen(false); setReplyText('') }}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="tm-reply-send"
                  onClick={handleReply}
                  disabled={!replyText.trim()}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                  </svg>
                  Envoyer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  :root {
    --violet: #6C3FC8;
    --orange: #F97316;
    --border: rgba(255,255,255,0.07);
    --text: #F0EDF8;
    --muted: rgba(240,237,248,0.35);
    --dimmed: rgba(240,237,248,0.18);
  }

  @keyframes tmIn {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Root ── */
  .tm-root {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    animation: tmIn 0.3s ease both;
    padding: 4px 0;
  }

  /* ── Avatar ── */
  .tm-avatar {
    width: 32px; height: 32px;
    border-radius: 8px;
    background: rgba(255,255,255,0.05);
    border: 1px solid var(--border);
    display: grid;
    place-items: center;
    font-family: 'Cormorant Garamond', serif;
    font-size: 15px;
    font-weight: 600;
    color: var(--dimmed);
    flex-shrink: 0;
    margin-top: 2px;
  }

  .tm-avatar-admin {
    background: rgba(108,63,200,0.14);
    border-color: rgba(108,63,200,0.25);
    color: #A78BFA;
  }

  .tm-own .tm-avatar {
    background: rgba(249,115,22,0.1);
    border-color: rgba(249,115,22,0.22);
    color: #FB923C;
  }

  .tm-avatar-internal {
    background: rgba(249,115,22,0.08);
    border-color: rgba(249,115,22,0.18);
    color: #F97316;
  }

  /* ── Body ── */
  .tm-body { flex: 1; min-width: 0; }

  .tm-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 7px;
  }

  .tm-author-row {
    display: flex;
    align-items: center;
    gap: 7px;
    flex-wrap: wrap;
  }

  .tm-author {
    font-family: 'Jost', sans-serif;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: 0.01em;
  }

  /* Badges */
  .tm-badge {
    font-family: 'Jost', sans-serif;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 2px 7px;
    border-radius: 4px;
  }

  .tm-badge-support {
    background: rgba(108,63,200,0.13);
    border: 1px solid rgba(108,63,200,0.25);
    color: #A78BFA;
  }

  .tm-badge-internal {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: rgba(249,115,22,0.1);
    border: 1px solid rgba(249,115,22,0.22);
    color: #F97316;
  }

  .tm-time {
    font-family: 'Jost', sans-serif;
    font-size: 10.5px;
    font-weight: 300;
    color: var(--dimmed);
    letter-spacing: 0.02em;
    flex-shrink: 0;
  }

  /* ── Bubble ── */
  .tm-bubble {
    background: rgba(255,255,255,0.022);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px 16px;
    transition: border-color 0.2s;
  }

  .tm-own .tm-bubble {
    background: rgba(108,63,200,0.07);
    border-color: rgba(108,63,200,0.18);
  }

  .tm-internal .tm-bubble {
    background: rgba(249,115,22,0.04);
    border-color: rgba(249,115,22,0.14);
  }

  .tm-text {
    font-family: 'Jost', sans-serif;
    font-size: 13.5px;
    font-weight: 300;
    line-height: 1.7;
    color: var(--muted);
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
  }

  /* ── Attachments ── */
  .tm-attachments {
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
  }

  .tm-att {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 11px 6px 10px;
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--border);
    border-radius: 7px;
    font-family: 'Jost', sans-serif;
    font-size: 11.5px;
    font-weight: 400;
    color: var(--muted);
    cursor: pointer;
    width: fit-content;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    text-align: left;
  }

  .tm-att:hover {
    background: rgba(108,63,200,0.09);
    border-color: rgba(108,63,200,0.22);
    color: var(--text);
  }

  .tm-att-name {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tm-att-size {
    font-size: 10px;
    font-weight: 300;
    color: var(--dimmed);
  }

  .tm-att-arrow {
    color: var(--dimmed);
    display: flex;
    align-items: center;
    opacity: 0;
    transform: translateX(-3px);
    transition: opacity 0.15s, transform 0.15s;
  }

  .tm-att:hover .tm-att-arrow {
    opacity: 1;
    transform: translateX(0);
  }

  /* ── Reply button ── */
  .tm-reply-btn {
    margin-top: 8px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    background: none;
    border: none;
    border-radius: 6px;
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.03em;
    color: var(--dimmed);
    cursor: pointer;
    transition: color 0.15s, background 0.15s;
  }

  .tm-reply-btn:hover,
  .tm-reply-btn-open {
    color: #A78BFA;
    background: rgba(108,63,200,0.08);
  }

  /* ── Reply compose ── */
  .tm-reply-wrap {
    margin-top: 10px;
    animation: tmIn 0.2s ease both;
  }

  .tm-reply-input-wrap { position: relative; }

  .tm-reply-input {
    width: 100%;
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 13px;
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    font-weight: 300;
    color: var(--text);
    line-height: 1.6;
    resize: none;
    outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .tm-reply-input::placeholder { color: var(--dimmed); }

  .tm-reply-input:focus {
    border-color: rgba(108,63,200,0.5);
    background: rgba(108,63,200,0.05);
    box-shadow: 0 0 0 3px rgba(108,63,200,0.07);
  }

  .tm-reply-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
  }

  .tm-reply-cancel {
    padding: 7px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--border);
    border-radius: 7px;
    font-family: 'Jost', sans-serif;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--muted);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  .tm-reply-cancel:hover { background: rgba(255,255,255,0.06); color: var(--text); }

  .tm-reply-send {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 16px;
    background: linear-gradient(130deg, #6C3FC8, #2B6FE8);
    border: none;
    border-radius: 7px;
    font-family: 'Jost', sans-serif;
    font-size: 11.5px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    transition: transform 0.18s, box-shadow 0.22s, opacity 0.18s;
  }

  .tm-reply-send:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(108,63,200,0.35);
  }

  .tm-reply-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  /* ── Image preview overlay ── */
  .tm-overlay {
    position: fixed;
    inset: 0;
    background: rgba(4, 3, 10, 0.92);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: tmIn 0.2s ease;
    backdrop-filter: blur(6px);
  }

  .tm-preview {
    position: relative;
    max-width: 88vw;
    max-height: 88vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .tm-preview img {
    max-width: 100%;
    max-height: 80vh;
    object-fit: contain;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,0.08);
    box-shadow: 0 24px 80px rgba(0,0,0,0.7);
  }

  .tm-preview-name {
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    font-weight: 300;
    color: var(--dimmed);
    letter-spacing: 0.04em;
  }

  .tm-preview-close {
    position: absolute;
    top: -44px; right: 0;
    width: 32px; height: 32px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 8px;
    color: var(--muted);
    cursor: pointer;
    display: grid;
    place-items: center;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }

  .tm-preview-close:hover {
    background: rgba(239,68,68,0.2);
    border-color: rgba(239,68,68,0.3);
    color: #FCA5A5;
  }
`