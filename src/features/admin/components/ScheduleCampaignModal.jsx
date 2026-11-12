import { useState, useEffect } from 'react'
import { X, Calendar, Save, Info } from 'lucide-react'
import styles from './ScheduleCampaignModal.module.css'

export default function ScheduleCampaignModal({ open, onClose, campaign, onSubmit, loading }) {
  const [startsAt, setStartsAt] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || !campaign) return
    // Pré-remplir avec la date existante si elle est dans le futur
    // Sinon, proposer une valeur par défaut : maintenant + 1h
    const current = campaign.starts_at ? new Date(campaign.starts_at) : null
    const defaultDate = current && current > new Date()
      ? current
      : new Date(Date.now() + 60 * 60 * 1000)
    
    // Format input datetime-local : YYYY-MM-DDTHH:mm
    const pad = n => String(n).padStart(2, '0')
    const localIso = `${defaultDate.getFullYear()}-${pad(defaultDate.getMonth()+1)}-${pad(defaultDate.getDate())}T${pad(defaultDate.getHours())}:${pad(defaultDate.getMinutes())}`
    
    setStartsAt(localIso)
    setError('')
  }, [open, campaign])

  if (!open || !campaign) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!startsAt) {
      setError('Veuillez choisir une date et une heure.')
      return
    }
    const date = new Date(startsAt)
    if (date <= new Date()) {
      setError('La date doit être dans le futur.')
      return
    }
    onSubmit(startsAt)
  }

  // Valeur minimum pour l'input (maintenant)
  const now = new Date()
  const pad = n => String(n).padStart(2, '0')
  const minDate = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} role="dialog">
        
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <div className={styles.iconWrap}>
              <Calendar size={20} />
            </div>
            <div>
              <h2 className={styles.title}>Planifier la campagne</h2>
              <p className={styles.subtitle}>{campaign.nom}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Date et heure de démarrage <span className={styles.req}>*</span></label>
            <input
              type="datetime-local"
              value={startsAt}
              onChange={e => { setStartsAt(e.target.value); setError('') }}
              min={minDate}
              disabled={loading}
              autoFocus
            />
          </div>

          <div className={styles.infoBox}>
            <Info size={16} className={styles.infoIcon} />
            <div>
              La campagne basculera automatiquement en <strong>active</strong> à cette date.
               Les vidéos éligibles seront alors 
              matérialisées et la diffusion commencera.
            </div>
          </div>

          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.footer}>
            <button type="button" className={styles.btnCancel} onClick={onClose} disabled={loading}>
              Annuler
            </button>
            <button type="submit" className={styles.btnSubmit} disabled={loading}>
              {loading ? <span className={styles.spinner} /> : <Save size={16} />}
              {loading ? 'Planification...' : 'Planifier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}