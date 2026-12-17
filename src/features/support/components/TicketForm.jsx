import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import s from '../styles/support.module.css'

const MAX_SUBJECT = 120
const MAX_DESC = 2000

export default function TicketForm({ categories = [], priorities = [], onSubmit }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ sujet: '', description: '', category_id: '', priority_id: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Les catégories arrivent après le premier rendu : on sélectionne la première par défaut
  const categoryId = form.category_id || categories[0]?.id || ''
  const set = (patch) => setForm(f => ({ ...f, ...patch }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    if (!form.sujet.trim() || !form.description.trim()) {
      setError('Merci de renseigner le sujet et la description.')
      return
    }
    setError('')
    setSubmitting(true)
    const result = await onSubmit({
      ...form,
      sujet: form.sujet.trim(),
      description: form.description.trim(),
      category_id: categoryId,
      priority_id: form.priority_id || null,
    })
    if (result.success) {
      navigate(`/support/ticket/${result.ticket.id}`, { replace: true })
    } else {
      setSubmitting(false)
      setError(result.error || 'Une erreur est survenue, réessayez.')
    }
  }

  return (
    <form className={s.formCard} onSubmit={handleSubmit} noValidate>
      {error && <div className={s.error} role="alert">{error}</div>}

      {categories.length > 0 && (
        <div className={s.field}>
          <div className={s.label}>Catégorie</div>
          <div className={s.catGrid}>
            {categories.map(c => (
              <button key={c.id} type="button"
                className={`${s.cat} ${categoryId === c.id ? s.catActive : ''}`}
                onClick={() => set({ category_id: c.id })}>
                {c.icon && <span aria-hidden="true">{c.icon}</span>}{c.nom}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={s.field}>
        <label className={s.label} htmlFor="tk-sujet">
          Sujet <span className={s.counter}>{form.sujet.length}/{MAX_SUBJECT}</span>
        </label>
        <input id="tk-sujet" className={s.input} value={form.sujet} maxLength={MAX_SUBJECT}
          placeholder="Résumez votre demande en une phrase"
          onChange={e => set({ sujet: e.target.value })} />
      </div>

      <div className={s.field}>
        <label className={s.label} htmlFor="tk-desc">
          Description <span className={s.counter}>{form.description.length}/{MAX_DESC}</span>
        </label>
        <textarea id="tk-desc" className={s.textarea} rows={6} value={form.description} maxLength={MAX_DESC}
          placeholder="Que s'est-il passé ? Que cherchiez-vous à faire ?"
          onChange={e => set({ description: e.target.value })} />
      </div>

      {priorities.length > 0 && (
        <div className={s.field} style={{ marginBottom: 0 }}>
          <label className={s.label} htmlFor="tk-prio">Priorité <span className={s.optional}>Optionnel</span></label>
          <select id="tk-prio" className={s.select} style={{ width: '100%', maxWidth: '100%', borderRadius: 'var(--radius-lg)' }}
            value={form.priority_id} onChange={e => set({ priority_id: e.target.value })}>
            <option value="">Aucune priorité</option>
            {priorities.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
          </select>
        </div>
      )}

      <div className={s.formActions}>
        <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={() => navigate('/support')} disabled={submitting}>Annuler</button>
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`} disabled={submitting}>
          {submitting ? <><span className={s.spinner} /> Envoi…</> : 'Envoyer la demande'}
        </button>
      </div>
    </form>
  )
}
