import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function TicketForm({ 
  categories, 
  priorities, 
  onSubmit, 
  loading = false 
}) {
  const [formData, setFormData] = useState({
    sujet: '',
    description: '',
    category_id: categories[0]?.id || '',
    priority_id: ''
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.sujet.trim() || !formData.description.trim()) {
      setError('Veuillez remplir tous les champs')
      return
    }

    const result = await onSubmit(formData)
    if (result.success) {
      navigate(`/support/ticket/${result.ticket.id}`)
    } else {
      setError(result.error || 'Une erreur est survenue')
    }
  }

  return (
    <>
      <style>{TICKET_FORM_CSS}</style>
      <div className="ticket-form-container">
        <form onSubmit={handleSubmit} className="ticket-form">
          <div className="form-group">
            <label className="form-label">Catégorie</label>
            <select
              className="form-select"
              value={formData.category_id}
              onChange={(e) => setFormData({...formData, category_id: e.target.value})}
              disabled={loading}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priorité (optionnelle)</label>
            <select
              className="form-select"
              value={formData.priority_id}
              onChange={(e) => setFormData({...formData, priority_id: e.target.value})}
              disabled={loading}
            >
              <option value="">Sélectionner une priorité</option>
              {priorities.map(p => (
                <option key={p.id} value={p.id}>{p.nom}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Sujet</label>
            <input
              type="text"
              className="form-input"
              value={formData.sujet}
              onChange={(e) => setFormData({...formData, sujet: e.target.value})}
              placeholder="Résumez votre demande"
              disabled={loading}
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Décrivez votre problème en détail..."
              rows={6}
              disabled={loading}
            />
          </div>

          {error && (
            <div className="form-error">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={() => navigate('/support')}
              disabled={loading}
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Création en cours...
                </>
              ) : (
                'Créer le ticket'
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

const TICKET_FORM_CSS = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .ticket-form-container {
    background: #0C0918;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    padding: 28px;
  }

  .ticket-form {
    max-width: 600px;
    margin: 0 auto;
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255,255,255,0.7);
    margin-bottom: 6px;
    letter-spacing: 0.02em;
  }

  .form-select,
  .form-input,
  .form-textarea {
    width: 100%;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 13px;
    color: #fff;
    transition: border-color 0.2s;
    font-family: 'DM Sans', sans-serif;
  }

  .form-select:hover,
  .form-input:hover,
  .form-textarea:hover {
    border-color: rgba(108,63,200,0.3);
  }

  .form-select:focus,
  .form-input:focus,
  .form-textarea:focus {
    outline: none;
    border-color: #6C3FC8;
  }

  .form-select option {
    background: #0C0918;
    color: #fff;
  }

  .form-textarea {
    resize: vertical;
    min-height: 120px;
  }

  .form-error {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    background: rgba(239,68,68,0.08);
    border: 1px solid rgba(239,68,68,0.15);
    border-radius: 8px;
    color: #F87171;
    font-size: 12px;
    margin-bottom: 20px;
  }

  .form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 24px;
  }

  .btn-primary,
  .btn-secondary {
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .btn-primary {
    background: linear-gradient(135deg, #6C3FC8, #2B6FE8);
    color: #fff;
  }

  .btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(108,63,200,0.3);
  }

  .btn-secondary {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.7);
  }

  .btn-secondary:hover:not(:disabled) {
    background: rgba(255,255,255,0.08);
  }

  .btn-primary:disabled,
  .btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .spinner {
    width: 14px;
    height: 14px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    display: inline-block;
  }
`