import { useSupport } from '../hooks/useSupport'
import TicketForm from '../components/TicketForm'

export default function NewTicketPage() {
  const { categories, priorities, loading, createTicket } = useSupport()

  return (
    <>
      <style>{NEW_TICKET_PAGE_CSS}</style>
      <div className="new-ticket-root">
        <div className="new-ticket-header">
          <div>
            <h1 className="new-ticket-title">Nouveau ticket</h1>
            <p className="new-ticket-subtitle">
              Décrivez votre problème, nous vous répondrons dans les plus brefs délais.
            </p>
          </div>
        </div>

        <TicketForm
          categories={categories}
          priorities={priorities}
          onSubmit={createTicket}
          loading={loading}
        />
      </div>
    </>
  )
}

const NEW_TICKET_PAGE_CSS = `
  .new-ticket-root {
    max-width: 800px;
    margin: 0 auto;
    padding: 34px 28px;
    min-height: 100vh;
    background: #080610;
    color: #fff;
  }

  .new-ticket-header {
    margin-bottom: 28px;
  }

  .new-ticket-title {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.03em;
    margin-bottom: 6px;
  }

  .new-ticket-subtitle {
    font-size: 14px;
    color: rgba(255,255,255,0.4);
  }

  @media (max-width: 768px) {
    .new-ticket-root { padding: 24px 16px; }
  }
`