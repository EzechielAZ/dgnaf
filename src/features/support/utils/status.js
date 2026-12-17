export const STATUS_META = {
  ouvert: { label: 'Ouvert', tone: 'violet' },
  en_cours: { label: 'En cours', tone: 'blue' },
  en_attente: { label: 'En attente', tone: 'orange' },
  resolu: { label: 'Résolu', tone: 'green' },
  ferme: { label: 'Fermé', tone: 'gray' },
}

export const statusLabel = (status) => STATUS_META[status?.nom]?.label || status?.nom || ''
