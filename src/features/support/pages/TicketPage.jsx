import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import { useAuth } from '../../auth/hooks/useAuth'
import TicketStatusBadge from '../components/TicketStatusBadge'
import TicketPriorityBadge from '../components/TicketPriorityBadge'
import TicketMessage from '../components/TicketMessage'
import s from '../styles/support.module.css'

function Shell({ children, onBack, title = '' }) {
  return (
    <div className={s.page}>
      <header className={s.topbar}>
        <div className={s.topbarInner}>
          <button type="button" className={s.iconBtn} onClick={onBack} aria-label="Retour">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
          </button>
          <h1 className={s.topbarTitle}>{title}</h1>
        </div>
      </header>
      {children}
    </div>
  )
}

export default function TicketPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const {
    currentTicket, loading, error, loadTicket, addMessage,
    urgentCost, userPoints, markAsUrgent,
  } = useSupport()

  const [text, setText] = useState('')
  const [internal, setInternal] = useState(false)
  const [sending, setSending] = useState(false)
  const [urgentOpen, setUrgentOpen] = useState(false)
  const [urgentBusy, setUrgentBusy] = useState(false)
  const [urgentError, setUrgentError] = useState('')
  const endRef = useRef(null)
  const taRef = useRef(null)
  const firstScroll = useRef(true)

  useEffect(() => { if (id) loadTicket(id) }, [id, loadTicket])

  const ticket = String(currentTicket?.id) === id ? currentTicket : null

  const messages = useMemo(() => {
    const list = (ticket?.messages || []).filter(m => isAdmin || !m.is_internal)
    return [...list].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  }, [ticket?.messages, isAdmin])

  useEffect(() => {
    if (!ticket) return
    endRef.current?.scrollIntoView({ behavior: firstScroll.current ? 'auto' : 'smooth', block: 'end' })
    firstScroll.current = false
  }, [messages.length, ticket])

  // Textarea auto-extensible
  useEffect(() => {
    const el = taRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`
  }, [text])

  const back = () => navigate('/support')

  if (!ticket && loading) {
    return (
      <Shell onBack={back} title="Ticket">
        <main className={s.wrap}>
          <div className={s.list} style={{ paddingTop: 32 }} aria-busy="true">
            <div className={s.skel} style={{ height: 96 }} /><div className={s.skel} style={{ height: 160 }} />
          </div>
        </main>
      </Shell>
    )
  }

  if (!ticket || error) {
    return (
      <Shell onBack={back} title="Ticket">
        <main className={s.wrap}>
          <div className={s.empty}>
            <h3 className={s.emptyTitle}>Ticket introuvable</h3>
            <p className={s.emptyText}>Il n'existe pas ou a été supprimé.</p>
            <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={back}>Retour au support</button>
          </div>
        </main>
      </Shell>
    )
  }

  if (!isAdmin && ticket.user_id !== user?.id) {
    return (
      <Shell onBack={back} title="Ticket">
        <main className={s.wrap}>
          <div className={s.empty}>
            <h3 className={s.emptyTitle}>Accès non autorisé</h3>
            <p className={s.emptyText}>Ce ticket ne vous appartient pas.</p>
          </div>
        </main>
      </Shell>
    )
  }

  const createdAt = new Date(ticket.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  const canSend = text.trim().length > 0 && !sending
  const lowPoints = (userPoints ?? 0) < (urgentCost ?? 0)

  const send = async (e) => {
    e?.preventDefault()
    if (!canSend) return
    setSending(true)
    const body = text
    setText('')
    const res = await addMessage(id, body, isAdmin && internal)
    if (!res.success) setText(body)
    setSending(false)
  }

  const confirmUrgent = async () => {
    setUrgentBusy(true)
    setUrgentError('')
    const res = await markAsUrgent(id)
    setUrgentBusy(false)
    if (res.success) setUrgentOpen(false)
    else setUrgentError(res.error || 'Une erreur est survenue.')
  }

  return (
    <Shell onBack={back} title={ticket.numero || 'Ticket'}>
      <main className={s.wrap}>
        <section className={s.head}>
          <div className={s.headTags}>
            <TicketStatusBadge status={ticket.status} />
            {ticket.priority && <TicketPriorityBadge priority={ticket.priority} />}
            {ticket.is_urgent && <span className={`${s.urgentMark} ${s.inline}`}><svg className={s.ico} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg> Prioritaire</span>}
          </div>
          <h2 className={s.headTitle}>{ticket.sujet}</h2>
          <div className={s.headMeta}>
            <span>Ouvert le {createdAt}</span>
            {ticket.category && <span className={s.inline}><svg className={s.ico} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1" /></svg> {ticket.category.nom}</span>}
            {isAdmin && ticket.user?.nom_complet && <span>Par {ticket.user.nom_complet}</span>}
          </div>
        </section>

        <section className={s.panel}>
          <p className={s.panelLabel}>Description</p>
          <p className={s.panelText}>{ticket.description}</p>
          {!isAdmin && !ticket.is_urgent && urgentCost != null && (
            <button type="button" className={`${s.btn} ${s.btnSoft} ${s.btnSm} ${s.urgentBtn}`} onClick={() => setUrgentOpen(true)}>
              <svg className={s.ico} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg> Traitement prioritaire · {urgentCost} pts
            </button>
          )}
        </section>

        <div className={s.threadHead}>
          <h3 className={s.threadTitle}>Conversation</h3>
          <span className={s.threadCount}>{messages.length} message{messages.length > 1 ? 's' : ''}</span>
        </div>

        <div className={s.thread}>
          {messages.length === 0
            ? <div className={s.noMsg}>Aucun message pour l'instant. Écrivez-nous ci-dessous.</div>
            : messages.map(m => <TicketMessage key={m.id} message={m} isOwn={m.user?.id === user?.id} />)}
          <div ref={endRef} style={{ scrollMarginBottom: 160 }} />
        </div>
      </main>

      <form className={s.composer} onSubmit={send}>
        <div className={s.composerInner}>
          {isAdmin && (
            <label className={s.internalToggle}>
              <input type="checkbox" checked={internal} onChange={e => setInternal(e.target.checked)} /> Note interne (invisible pour l'utilisateur)
            </label>
          )}
          <div className={s.composerRow}>
            <textarea
              ref={taRef} className={s.textarea} rows={1} value={text} disabled={sending}
              placeholder="Écrire un message…" aria-label="Votre message"
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e) }}
            />
            <button type="submit" className={s.send} disabled={!canSend} aria-label="Envoyer">
              {sending
                ? <span className={s.spinner} />
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>}
            </button>
          </div>
        </div>
      </form>

      {urgentOpen && (
        <div className={s.overlay} onClick={() => !urgentBusy && setUrgentOpen(false)}>
          <div className={s.modal} role="dialog" aria-modal="true" aria-labelledby="urgent-title" onClick={e => e.stopPropagation()}>
            <h3 id="urgent-title" className={s.modalTitle}>Traitement prioritaire</h3>
            <p className={s.modalText}>Votre ticket sera traité en priorité par l'équipe.</p>
            <div className={s.rows}>
              <div className={s.row}><span>Coût</span><b>{urgentCost} pts</b></div>
              <div className={s.row}><span>Votre solde</span><b className={lowPoints ? s.bad : ''}>{userPoints ?? 0} pts</b></div>
              <div className={s.row}><span>Solde après</span><b>{lowPoints ? '—' : `${userPoints - urgentCost} pts`}</b></div>
            </div>
            {urgentError && <div className={s.error} role="alert">{urgentError}</div>}
            <div className={s.modalActions}>
              <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={() => setUrgentOpen(false)} disabled={urgentBusy}>Annuler</button>
              <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={confirmUrgent} disabled={urgentBusy || lowPoints}>
                {urgentBusy ? <span className={s.spinner} /> : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  )
}
