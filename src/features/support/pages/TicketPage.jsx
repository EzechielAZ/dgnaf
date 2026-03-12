import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import { useAuth } from '../../auth/hooks/useAuth'
import TicketStatusBadge from '../components/TicketStatusBadge'
import TicketPriorityBadge from '../components/TicketPriorityBadge'

export default function TicketPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { currentTicket, loading, error, loadTicket, addMessage, updateTicketStatus } = useSupport()
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (id) loadTicket(id)
  }, [id, loadTicket])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    await addMessage(id, newMessage)
    setNewMessage('')
    setSending(false)
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#080610', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: 32, height: 32, border: '2px solid rgba(108,63,200,0.2)', borderTopColor: '#6C3FC8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }

  if (error || !currentTicket) {
    return (
      <div style={{ minHeight: '100vh', background: '#080610', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
        Ticket non trouvé
      </div>
    )
  }

  // Vérifier que l'utilisateur est autorisé à voir ce ticket
  if (!isAdmin && currentTicket.user_id !== user?.id) {
    return (
      <div style={{ minHeight: '100vh', background: '#080610', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
        Accès non autorisé
      </div>
    )
  }

  return (
    <>
      <style>{TICKET_PAGE_CSS}</style>
      <div className="ticket-page-root">
        <button className="back-btn" onClick={() => navigate('/support')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Retour aux tickets
        </button>

        <div className="ticket-header">
          <div>
            <h1 className="ticket-title">{currentTicket.sujet}</h1>
            <div className="ticket-meta">
              <span className="ticket-number">{currentTicket.numero}</span>
              <span className="ticket-date">
                Créé le {new Date(currentTicket.created_at).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
          <div className="ticket-badges">
            <TicketStatusBadge status={currentTicket.status} />
            {currentTicket.priority && (
              <TicketPriorityBadge priority={currentTicket.priority} />
            )}
          </div>
        </div>

        <div className="ticket-description">
          <p>{currentTicket.description}</p>
        </div>

        <div className="messages-section">
          <h2 className="messages-title">Conversation</h2>
          
          <div className="messages-list">
            {currentTicket.messages?.map((msg, idx) => (
              <div key={msg.id} className={`message ${msg.user_id === user?.id ? 'message-own' : ''}`}>
                <div className="message-header">
                  <span className="message-author">{msg.user?.nom_complet}</span>
                  <span className="message-time">
                    {new Date(msg.created_at).toLocaleString('fr-FR')}
                  </span>
                </div>
                <div className="message-content">{msg.message}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendMessage} className="message-form">
            <textarea
              className="message-input"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Votre message..."
              rows={3}
              disabled={sending}
            />
            <button type="submit" className="send-btn" disabled={!newMessage.trim() || sending}>
              {sending ? 'Envoi...' : 'Envoyer'}
            </button>
          </form>
        </div>
      </div>
    </>
  )
}

const TICKET_PAGE_CSS = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .ticket-page-root {
    max-width: 800px;
    margin: 0 auto;
    padding: 34px 28px;
    min-height: 100vh;
    background: #080610;
    color: #fff;
  }

  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.4);
    font-size: 13px;
    cursor: pointer;
    margin-bottom: 24px;
    padding: 6px 0;
  }

  .back-btn:hover {
    color: #fff;
  }

  .ticket-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 24px;
    padding-bottom: 20px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }

  .ticket-title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 8px;
    letter-spacing: -0.02em;
  }

  .ticket-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12px;
    color: rgba(255,255,255,0.3);
  }

  .ticket-number {
    font-family: 'Space Mono', monospace;
    padding: 2px 8px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 4px;
  }

  .ticket-badges {
    display: flex;
    gap: 8px;
  }

  .ticket-description {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 32px;
    line-height: 1.6;
    color: rgba(255,255,255,0.8);
  }

  .messages-section {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 12px;
    padding: 24px;
  }

  .messages-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 20px;
  }

  .messages-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 24px;
    max-height: 400px;
    overflow-y: auto;
    padding-right: 8px;
  }

  .message {
    padding: 16px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 10px;
  }

  .message-own {
    background: rgba(108,63,200,0.08);
    border-color: rgba(108,63,200,0.2);
  }

  .message-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 12px;
  }

  .message-author {
    font-weight: 600;
    color: rgba(255,255,255,0.9);
  }

  .message-time {
    color: rgba(255,255,255,0.3);
  }

  .message-content {
    font-size: 13px;
    line-height: 1.5;
    color: rgba(255,255,255,0.8);
    white-space: pre-wrap;
  }

  .message-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid rgba(255,255,255,0.07);
  }

  .message-input {
    width: 100%;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    padding: 12px;
    color: #fff;
    font-size: 13px;
    resize: vertical;
  }

  .message-input:focus {
    outline: none;
    border-color: #6C3FC8;
  }

  .send-btn {
    align-self: flex-end;
    padding: 8px 20px;
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    border: none;
    border-radius: 8px;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .send-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(108,63,200,0.3);
  }

  .send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    .ticket-page-root { padding: 24px 16px; }
    .ticket-header { flex-direction: column; gap: 16px; }
  }
`