import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSupport } from '../hooks/useSupport'
import { useAuth } from '../../auth/hooks/useAuth'
import TicketCard from '../components/TicketCard'
import TicketFilters from '../components/TicketFilters'
import s from '../styles/support.module.css'

const PlusIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>

export default function SupportPage() {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const { tickets, statuses, categories, loading, error, loadTickets } = useSupport()
  const [filters, setFilters] = useState({})

  useEffect(() => { loadTickets(filters) }, [loadTickets, filters])

  const hasFilters = Object.values(filters).some(Boolean)
  const firstLoad = loading && tickets.length === 0

  return (
    <div className={s.page}>
      <header className={s.topbar}>
        <div className={s.topbarInner}>
          <button type="button" className={s.iconBtn} onClick={() => navigate('/dashboard')} aria-label="Retour">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
          </button>
          <h1 className={s.topbarTitle}>Support</h1>
          <Link to="/support/nouveau" className={`${s.btn} ${s.btnPrimary} ${s.btnSm}`}><PlusIcon /> Nouveau</Link>
        </div>
      </header>

      <main className={s.wrap}>
        <section className={s.hero}>
          <h2 className={s.heroTitle}>Comment pouvons-nous vous aider ?</h2>
          <p className={s.heroText}>Suivez vos demandes ou contactez l'équipe en quelques secondes.</p>
        </section>

        <TicketFilters filters={filters} onChange={setFilters} statuses={statuses} categories={categories} />

        {error && <div className={s.error} role="alert">{error}</div>}

        {firstLoad ? (
          <div className={s.list} aria-busy="true">
            {[0, 1, 2].map(i => <div key={i} className={s.skel} style={{ animationDelay: `${i * 120}ms` }} />)}
          </div>
        ) : tickets.length === 0 ? (
          <div className={s.empty}>
            <div className={s.emptyIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
            </div>
            <h3 className={s.emptyTitle}>{hasFilters ? 'Aucun résultat' : 'Aucun ticket pour le moment'}</h3>
            <p className={s.emptyText}>{hasFilters ? 'Essayez d\'autres filtres ou une autre recherche.' : 'Une question, un souci ? Notre équipe vous répond.'}</p>
            {hasFilters
              ? <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={() => setFilters({})}>Réinitialiser</button>
              : <Link to="/support/nouveau" className={`${s.btn} ${s.btnPrimary}`}><PlusIcon /> Créer un ticket</Link>}
          </div>
        ) : (
          <div className={`${s.list} ${loading ? s.listBusy : ''}`}>
            {tickets.map((t, i) => <TicketCard key={t.id} ticket={t} index={i} isAdmin={isAdmin} />)}
          </div>
        )}
      </main>
    </div>
  )
}
