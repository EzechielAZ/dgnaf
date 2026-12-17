import { useNavigate } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import TicketForm from '../components/TicketForm'
import s from '../styles/support.module.css'

export default function NewTicketPage() {
  const navigate = useNavigate()
  const { categories, priorities, createTicket } = useSupport()

  return (
    <div className={s.page}>
      <header className={s.topbar}>
        <div className={s.topbarInner}>
          <button type="button" className={s.iconBtn} onClick={() => navigate('/support')} aria-label="Retour">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
          </button>
          <h1 className={s.topbarTitle}>Nouvelle demande</h1>
        </div>
      </header>

      <main className={s.wrap}>
        <section className={s.hero}>
          <h2 className={s.heroTitle}>Décrivez votre problème</h2>
          <p className={s.heroText}>Plus vous êtes précis, plus notre réponse sera rapide.</p>
        </section>
        <TicketForm categories={categories} priorities={priorities} onSubmit={createTicket} />
      </main>
    </div>
  )
}
