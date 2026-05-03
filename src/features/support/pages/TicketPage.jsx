// ========== TICKET PAGE — LUXURY EDITORIAL DARK ==========
// Palette: Violet #6C3FC8 · Bleu #2B6FE8 · Orange #F97316
// Typo: Cormorant Garamond (display) + Jost (body)

import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import { useAuth } from '../../auth/hooks/useAuth'
import TicketStatusBadge from '../components/TicketStatusBadge'
import TicketPriorityBadge from '../components/TicketPriorityBadge'
import TicketMessage from '../components/TicketMessage'

export default function TicketPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { currentTicket, loading, error, loadTicket, addMessage, updateTicketStatus, urgentCost, userPoints, markAsUrgent } = useSupport()
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [mounted, setMounted] = useState(false)
  const messagesEndRef = useRef(null)
  const [urgentModal, setUrgentModal] = useState(false)
  const [urgentLoading, setUrgentLoading] = useState(false)
  const [urgentError, setUrgentError] = useState(null)


  useEffect(() => {
    if (id) loadTicket(id)
    setTimeout(() => setMounted(true), 50)
  }, [id, loadTicket])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentTicket?.messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return
    setSending(true)
    await addMessage(id, newMessage)
    setNewMessage('')
    setSending(false)
  }

  const handleMarkAsUrgent = async () => {
    setUrgentLoading(true)
    setUrgentError(null)
    const result = await markAsUrgent(id)
    setUrgentLoading(false)
    if (result.success) {
      setUrgentModal(false)
    } else {
      setUrgentError(result.error)
    }
  }

  // ── États intermédiaires ──────────────────────────────────
  if (loading) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        .tp-loader { font-family: 'Jost', sans-serif; min-height: 100vh; background: #080612; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
        .tp-loader-spinner { width: 28px; height: 28px; border: 1.5px solid rgba(108,63,200,0.2); border-top-color: #6C3FC8; border-radius: 50%; animation: spin 0.75s linear infinite; }
        .tp-loader-text { font-size: 12px; font-weight: 400; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(240,237,248,0.18); }
      `}</style>
      <div className="tp-loader">
        <div className="tp-loader-spinner" />
        <span className="tp-loader-text">Chargement</span>
      </div>
    </>
  )

  if (error || !currentTicket) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,400&family=Jost:wght@300;400&display=swap');
        .tp-empty { font-family: 'Jost', sans-serif; min-height: 100vh; background: #080612; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: rgba(240,237,248,0.25); }
        .tp-empty em { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 32px; color: rgba(240,237,248,0.15); }
        .tp-empty span { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; }
      `}</style>
      <div className="tp-empty">
        <em>Introuvable.</em>
        <span>Ce ticket n'existe pas ou a été supprimé</span>
      </div>
    </>
  )

  if (!isAdmin && currentTicket.user_id !== user?.id) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Jost:wght@300;400&display=swap');
        .tp-denied { font-family: 'Jost', sans-serif; min-height: 100vh; background: #080612; display: flex; align-items: center; justify-content: center; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(239,68,68,0.5); }
      `}</style>
      <div className="tp-denied">Accès non autorisé</div>
    </>
  )

  const messages = currentTicket.messages || []
  const createdAt = new Date(currentTicket.created_at).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <>
      <style>{CSS}</style>
      <div className={`tp-root ${mounted ? 'visible' : ''}`}>
        <div className="glow-a" />
        <div className="glow-b" />

        {/* ── Back ── */}
        <button className="tp-back" onClick={() => navigate('/support')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Retour aux tickets
        </button>

        {/* ── Header ── */}
        <div className="tp-header">
          <div className="tp-header-left">
            <div className="tp-eyebrow">
              <div className="tp-dot" />
              <span>Support & Assistance</span>
            </div>
            <h1 className="tp-title">{currentTicket.sujet}</h1>
            <div className="tp-meta">
              {currentTicket.numero && (
                <span className="tp-num">{currentTicket.numero}</span>
              )}
              <span className="tp-sep">·</span>
              <span className="tp-date">Ouvert le {createdAt}</span>
              {currentTicket.category && (
                <>
                  <span className="tp-sep">·</span>
                  <span className="tp-cat">
                    {currentTicket.category.icon} {currentTicket.category.nom}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="tp-badges">
            <TicketStatusBadge status={currentTicket.status} />
            {currentTicket.priority && (
              <TicketPriorityBadge priority={currentTicket.priority} />
            )}
            {!currentTicket.is_urgent && !isAdmin && (
              <button className="tp-urgent-btn" onClick={() => setUrgentModal(true)}>
                ⚡ Traitement prioritaire — {urgentCost} pts
              </button>
            )}
            {/* Badge "Urgent" si déjà activé */}
            {currentTicket.is_urgent && (
              <span className="tp-urgent-badge">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 01-3.46 0" />
                </svg>
                Urgent
              </span>
            )}
          </div>
        </div>

        {/* ── Description ── */}
        <div className="tp-desc">
          <div className="tp-desc-label">Description initiale</div>
          <p className="tp-desc-text">{currentTicket.description}</p>
        </div>

        {/* ── Conversation ── */}
        <div className="tp-conv">
          <div className="tp-conv-head">
            <span className="tp-section-num">01</span>
            <h2 className="tp-conv-title">Conversation</h2>
            <span className="tp-msg-count">{messages.length} message{messages.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Messages */}
          <div className="tp-messages">
            {messages.length === 0 ? (
              <div className="tp-no-msg">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
                <span>Aucun message pour l'instant</span>
              </div>
            ) : (
              messages.map((msg) => (
                <TicketMessage
                  key={msg.id}
                  message={msg}
                  isOwn={msg.user_id === user?.id}
                  onReply={addMessage}
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Reply form */}
          <form onSubmit={handleSendMessage} className="tp-reply">
            <div className="tp-reply-input-wrap">
              <textarea
                className="tp-reply-input"
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="Rédigez votre message…"
                rows={3}
                disabled={sending}
                onKeyDown={e => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSendMessage(e)
                }}
              />
              <span className="tp-reply-hint">⌘↵ pour envoyer</span>
            </div>
            <div className="tp-reply-actions">
              <button
                type="submit"
                className="tp-send-btn"
                disabled={!newMessage.trim() || sending}
              >
                <div className="tp-send-inner">
                  {sending ? (
                    <>
                      <div className="tp-send-loader" />
                      Envoi…
                    </>
                  ) : (
                    <>
                      Envoyer
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                      </svg>
                    </>
                  )}
                </div>
              </button>
            </div>
          </form>
        </div>
        {/* ── Modal Urgence ── */}
        {urgentModal && (
          <div className="tp-modal-overlay" onClick={() => !urgentLoading && setUrgentModal(false)}>
            <div className="tp-modal" onClick={e => e.stopPropagation()}>

              {/* Header modal */}
              <div className="tp-modal-head">
                <div className="tp-modal-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="tp-modal-title">Passer en urgence</h3>
                  <p className="tp-modal-sub">Votre ticket sera traité en priorité</p>
                </div>
              </div>

              {/* Infos coût */}
              <div className="tp-modal-body">
                <div className="tp-modal-row">
                  <span className="tp-modal-label">Coût</span>
                  <span className="tp-modal-value tp-modal-cost">{urgentCost} pts</span>
                </div>
                <div className="tp-modal-row">
                  <span className="tp-modal-label">Votre solde</span>
                  <span className={`tp-modal-value ${userPoints < urgentCost ? 'tp-modal-insufficient' : 'tp-modal-ok'}`}>
                    {userPoints} pts
                  </span>
                </div>
                <div className="tp-modal-sep" />
                <div className="tp-modal-row">
                  <span className="tp-modal-label">Solde après</span>
                  <span className="tp-modal-value">
                    {userPoints >= urgentCost ? userPoints - urgentCost : '—'} pts
                  </span>
                </div>
              </div>

              {/* Erreur */}
              {urgentError && (
                <div className="tp-modal-error">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {urgentError}
                </div>
              )}

              {/* Actions */}
              <div className="tp-modal-actions">
                <button
                  className="tp-modal-cancel"
                  onClick={() => setUrgentModal(false)}
                  disabled={urgentLoading}
                >
                  Annuler
                </button>
                <button
                  className="tp-modal-confirm"
                  onClick={handleMarkAsUrgent}
                  disabled={urgentLoading || userPoints < urgentCost}
                >
                  {urgentLoading ? (
                    <>
                      <div className="tp-send-loader" />
                      Traitement…
                    </>
                  ) : (
                    <>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                      Confirmer — {urgentCost} pts
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --violet: #6C3FC8;
    --blue: #2B6FE8;
    --orange: #F97316;
    --bg: #080612;
    --surface: rgba(255,255,255,0.028);
    --border: rgba(255,255,255,0.07);
    --border-focus: rgba(108,63,200,0.52);
    --text: #F0EDF8;
    --muted: rgba(240,237,248,0.35);
    --dimmed: rgba(240,237,248,0.18);
  }

  /* ── Root ── */
  .tp-root {
    font-family: 'Jost', sans-serif;
    min-height: 100vh;
    background: var(--bg);
    color: var(--text);
    max-width: 800px;
    margin: 0 auto;
    padding: 48px 40px 80px;
    position: relative;
    opacity: 0;
    transform: translateY(12px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }

  .tp-root.visible { opacity: 1; transform: translateY(0); }

  /* Grain */
  .tp-root::before {
    content: '';
    position: fixed; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    background-size: 160px;
    pointer-events: none; z-index: 0; opacity: 0.5;
  }

  .glow-a {
    position: fixed; top: -180px; right: -100px;
    width: 460px; height: 460px;
    background: radial-gradient(ellipse, rgba(108,63,200,0.1) 0%, transparent 68%);
    pointer-events: none; z-index: 0;
  }
  .glow-b {
    position: fixed; bottom: -140px; left: -80px;
    width: 340px; height: 340px;
    background: radial-gradient(ellipse, rgba(43,111,232,0.07) 0%, transparent 68%);
    pointer-events: none; z-index: 0;
  }

  /* ── Back ── */
  .tp-back {
    position: relative; z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: none;
    border: none;
    padding: 0;
    font-family: 'Jost', sans-serif;
    font-size: 11.5px;
    font-weight: 500;
    letter-spacing: 0.06em;
    color: var(--dimmed);
    cursor: pointer;
    margin-bottom: 32px;
    transition: color 0.18s;
  }

  .tp-back:hover { color: var(--muted); }

  /* ── Header ── */
  .tp-header {
    position: relative; z-index: 1;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 28px;
    padding-bottom: 28px;
    border-bottom: 1px solid var(--border);
  }

  .tp-header-left { flex: 1; min-width: 0; }

  .tp-eyebrow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }

  .tp-dot {
    width: 5px; height: 5px;
    background: var(--orange);
    border-radius: 50%;
    animation: blink 2.5s ease-in-out infinite;
    flex-shrink: 0;
  }

  @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.3; } }

  .tp-eyebrow span {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--dimmed);
  }

  .tp-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(22px, 3.5vw, 32px);
    font-weight: 600;
    line-height: 1.1;
    color: var(--text);
    letter-spacing: -0.01em;
    margin-bottom: 12px;
    word-break: break-word;
  }

  .tp-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 12px;
    color: var(--dimmed);
  }

  .tp-num {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.08em;
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 2px 8px;
    color: var(--muted);
  }

  .tp-sep { opacity: 0.4; }
  .tp-date { font-weight: 300; }
  .tp-cat { font-weight: 400; color: var(--muted); }

  .tp-badges {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  /* ── Description ── */
  .tp-desc {
    position: relative; z-index: 1;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px 22px;
    margin-bottom: 32px;
  }

  .tp-desc-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--dimmed);
    margin-bottom: 10px;
  }

  .tp-desc-text {
    font-size: 13.5px;
    font-weight: 300;
    line-height: 1.7;
    color: var(--muted);
    white-space: pre-wrap;
  }

  /* ── Conversation ── */
  .tp-conv {
    position: relative; z-index: 1;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    overflow: hidden;
  }

  .tp-conv-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding: 20px 24px;
    border-bottom: 1px solid var(--border);
  }

  .tp-section-num {
    font-family: 'Cormorant Garamond', serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.18em;
    color: var(--violet);
    opacity: 0.7;
  }

  .tp-conv-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 20px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: -0.01em;
    flex: 1;
  }

  .tp-msg-count {
    font-size: 11px;
    font-weight: 500;
    background: rgba(108,63,200,0.12);
    border: 1px solid rgba(108,63,200,0.2);
    color: #A78BFA;
    padding: 3px 9px;
    border-radius: 100px;
    letter-spacing: 0.02em;
  }

  /* Messages list */
  .tp-messages {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px;
    max-height: 420px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(108,63,200,0.2) transparent;
  }

  .tp-messages::-webkit-scrollbar { width: 3px; }
  .tp-messages::-webkit-scrollbar-track { background: transparent; }
  .tp-messages::-webkit-scrollbar-thumb { background: rgba(108,63,200,0.2); border-radius: 4px; }

  /* No messages */
  .tp-no-msg {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 48px 24px;
    color: var(--dimmed);
    font-size: 12.5px;
    font-weight: 300;
    letter-spacing: 0.02em;
  }

  

  /* ── Reply form ── */
  .tp-reply {
    padding: 16px 20px 20px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .tp-reply-input-wrap {
    position: relative;
  }

  .tp-reply-input {
    width: 100%;
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 12px 14px 28px;
    font-family: 'Jost', sans-serif;
    font-size: 13.5px;
    font-weight: 300;
    color: var(--text);
    line-height: 1.6;
    resize: none;
    outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }

  .tp-reply-input::placeholder { color: var(--dimmed); }

  .tp-reply-input:focus {
    border-color: var(--border-focus);
    background: rgba(108,63,200,0.05);
    box-shadow: 0 0 0 3px rgba(108,63,200,0.07);
  }

  .tp-reply-input:disabled { opacity: 0.45; cursor: not-allowed; }

  .tp-reply-hint {
    position: absolute;
    bottom: 10px; right: 12px;
    font-size: 10px;
    font-weight: 400;
    letter-spacing: 0.04em;
    color: var(--dimmed);
    opacity: 0.5;
    pointer-events: none;
  }

  .tp-reply-actions {
    display: flex;
    justify-content: flex-end;
  }

  .tp-send-btn {
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.03em;
    padding: 10px 20px;
    background: linear-gradient(130deg, var(--violet) 0%, var(--blue) 100%);
    border: none;
    border-radius: 9px;
    color: #fff;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: transform 0.2s, box-shadow 0.25s, opacity 0.2s;
  }

  .tp-send-btn::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
    transform: translateX(-100%);
    transition: transform 0.55s ease;
  }

  .tp-send-btn:hover::after { transform: translateX(100%); }

  .tp-send-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(108,63,200,0.35);
  }

  .tp-send-btn:active:not(:disabled) { transform: translateY(0); }

  .tp-send-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  .tp-send-inner {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .tp-send-loader {
    width: 13px; height: 13px;
    border: 1.5px solid rgba(255,255,255,0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  @keyframes tmIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

  /* ── Mobile ── */
  @media (max-width: 768px) {
    .tp-root { padding: 28px 20px 60px; }

    .tp-header {
      flex-direction: column;
      gap: 16px;
    }

    .tp-badges { justify-content: flex-start; }

    .tp-title { font-size: clamp(20px, 6vw, 26px); }

    .tp-messages { max-height: 320px; }

    .tp-conv-head { padding: 16px 18px; }
    .tp-reply { padding: 14px 16px 18px; }
  }
    /* ── Urgent button ── */
.tp-urgent-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: rgba(249,115,22,0.08);
  border: 1px solid rgba(249,115,22,0.22);
  border-radius: 100px;
  font-family: 'Jost', sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #F97316;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.15s;
  letter-spacing: 0.03em;
}

.tp-urgent-btn:hover {
  background: rgba(249,115,22,0.14);
  border-color: rgba(249,115,22,0.4);
  transform: translateY(-1px);
}

.tp-urgent-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  background: rgba(239,68,68,0.12);        /* rouge, pas orange */
  border: 1px solid rgba(239,68,68,0.35);
  border-radius: 6px;                       /* carré, pas pill */
  font-family: 'Jost', sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #EF4444;                           /* rouge vif */
  letter-spacing: 0.06em;
  text-transform: uppercase;
  animation: urgentPulse 2.5s ease-in-out infinite;  /* pulse discret */
}

/* ── Modal ── */
.tp-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(4,3,10,0.85);
  backdrop-filter: blur(6px);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: tmIn 0.2s ease;
}

.tp-modal {
  background: #0F0C20;
  border: 1px solid rgba(249,115,22,0.2);
  border-radius: 16px;
  padding: 28px;
  width: 100%;
  max-width: 380px;
  box-shadow: 0 24px 80px rgba(0,0,0,0.6);
  animation: tmIn 0.25s ease;
}

.tp-modal-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.tp-modal-icon {
  width: 40px; height: 40px;
  border-radius: 10px;
  background: rgba(249,115,22,0.1);
  border: 1px solid rgba(249,115,22,0.22);
  display: grid;
  place-items: center;
  color: #F97316;
  flex-shrink: 0;
}

.tp-modal-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.01em;
  margin-bottom: 3px;
}

.tp-modal-sub {
  font-size: 12px;
  font-weight: 300;
  color: var(--dimmed);
}

.tp-modal-body {
  background: rgba(255,255,255,0.02);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tp-modal-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tp-modal-label {
  font-size: 12px;
  font-weight: 400;
  color: var(--dimmed);
}

.tp-modal-value {
  font-family: 'Space Mono', monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
}

.tp-modal-cost { color: #F97316; }
.tp-modal-ok   { color: #4ADE80; }
.tp-modal-insufficient { color: #EF4444; }

.tp-modal-sep {
  height: 1px;
  background: var(--border);
}

.tp-modal-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: rgba(239,68,68,0.06);
  border: 1px solid rgba(239,68,68,0.18);
  border-radius: 8px;
  font-size: 12px;
  color: rgba(239,68,68,0.85);
  margin-bottom: 16px;
}

.tp-modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.tp-modal-cancel {
  padding: 9px 16px;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: 'Jost', sans-serif;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--muted);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.tp-modal-cancel:hover:not(:disabled) {
  background: rgba(255,255,255,0.07);
  color: var(--text);
}

.tp-modal-cancel:disabled { opacity: 0.4; cursor: not-allowed; }

.tp-modal-confirm {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  background: linear-gradient(130deg, #F97316, #EF4444);
  border: none;
  border-radius: 8px;
  font-family: 'Jost', sans-serif;
  font-size: 12.5px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  transition: transform 0.18s, box-shadow 0.22s, opacity 0.18s;
}

.tp-modal-confirm:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(249,115,22,0.35);
}

.tp-modal-confirm:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}
`