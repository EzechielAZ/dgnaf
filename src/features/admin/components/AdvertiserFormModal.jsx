import { useState, useEffect } from 'react'
import { X, Building2, Mail, Phone, Globe, Image as ImageIcon, Save } from 'lucide-react'
import styles from './AdvertiserFormModal.module.css'

export default function AdvertiserFormModal({ open, onClose, onSubmit, initialData, loading }) {
  const [formData, setFormData] = useState({
    nom: '', email_contact: '', telephone_contact: '', site_url: '', logo_url: '', notes: '', statut: 'active'
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      if (initialData) {
        setFormData({
          nom: initialData.nom || '',
          email_contact: initialData.email_contact || '',
          telephone_contact: initialData.telephone_contact || '',
          site_url: initialData.site_url || '',
          logo_url: initialData.logo_url || '',
          notes: initialData.notes || '',
          statut: initialData.statut || 'active'
        })
      } else {
        setFormData({ nom: '', email_contact: '', telephone_contact: '', site_url: '', logo_url: '', notes: '', statut: 'active' })
      }
      setError('')
    }
  }, [open, initialData])

  if (!open) return null

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (error) setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.nom.trim()) {
      setError('Le nom de l’annonceur est obligatoire.')
      return
    }
    onSubmit(formData)
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} role="dialog">
        
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <div className={styles.iconWrap}>
              <Building2 size={20} className={styles.icon} />
            </div>
            <div>
              <h2 className={styles.title}>{initialData ? 'Modifier l’annonceur' : 'Nouvel annonceur'}</h2>
              <p className={styles.subtitle}>
                {initialData ? 'Mettez à jour les informations de la marque.' : 'Ajoutez une nouvelle marque partenaire.'}
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={loading}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Nom de l'annonceur <span className={styles.req}>*</span></label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              placeholder="Ex: Nike, Coca-Cola..."
              className={error && !formData.nom ? styles.inputError : ''}
              disabled={loading}
              autoFocus
            />
            {error && <span className={styles.errorMsg}>{error}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Email de contact</label>
              <div className={styles.inputWithIcon}>
                <Mail size={16} className={styles.inputIcon} />
                <input
                  type="email"
                  name="email_contact"
                  value={formData.email_contact}
                  onChange={handleChange}
                  placeholder="contact@marque.com"
                  disabled={loading}
                />
              </div>
            </div>
            <div className={styles.field}>
              <label>Téléphone</label>
              <div className={styles.inputWithIcon}>
                <Phone size={16} className={styles.inputIcon} />
                <input
                  type="tel"
                  name="telephone_contact"
                  value={formData.telephone_contact}
                  onChange={handleChange}
                  placeholder="+229 ..."
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <div className={styles.field}>
            <label>Site web</label>
            <div className={styles.inputWithIcon}>
              <Globe size={16} className={styles.inputIcon} />
              <input
                type="url"
                name="site_url"
                value={formData.site_url}
                onChange={handleChange}
                placeholder="https://..."
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>URL du Logo</label>
            <div className={styles.inputWithIcon}>
              <ImageIcon size={16} className={styles.inputIcon} />
              <input
                type="url"
                name="logo_url"
                value={formData.logo_url}
                onChange={handleChange}
                placeholder="https://.../logo.png"
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Notes internes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Informations supplémentaires..."
              rows={2}
              disabled={loading}
            />
          </div>

          <div className={styles.toggleRow}>
            <div>
              <label className={styles.toggleLabel}>Statut de l'annonceur</label>
              <p className={styles.toggleDesc}>Un annonceur inactif ne peut pas avoir de campagnes actives.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.statut === 'active'}
              className={`${styles.toggle} ${formData.statut === 'active' ? styles.toggleOn : ''}`}
              onClick={() => setFormData(p => ({ ...p, statut: p.statut === 'active' ? 'inactive' : 'active' }))}
              disabled={loading}
            >
              <span className={styles.toggleKnob} />
            </button>
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.btnCancel} onClick={onClose} disabled={loading}>
              Annuler
            </button>
            <button type="submit" className={styles.btnSubmit} disabled={loading}>
              {loading ? <span className={styles.spinner} /> : <Save size={16} />}
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}