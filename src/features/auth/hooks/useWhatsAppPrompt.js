// Gère l'affichage ponctuel du popup d'abonnement à la chaîne WhatsApp,
// déclenché une seule fois juste après la création de compte.

export const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029Vb8MnhiGZNCj0bAf1O3M'

const STORAGE_KEY = 'afrignity_whatsapp_prompt_status'
// Valeurs possibles : 'pending' | 'subscribed' | null (jamais déclenché)

export function getWhatsAppPromptStatus() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function setWhatsAppPromptStatus(status) {
  try {
    localStorage.setItem(STORAGE_KEY, status)
  } catch {
    // localStorage indisponible (mode privé strict, etc.) — on ignore silencieusement
  }
}

// À appeler juste après une inscription réussie, avant la redirection
// vers le dashboard, pour armer l'affichage du popup.
export function triggerWhatsAppPrompt() {
  setWhatsAppPromptStatus('pending')
}

// Ferme le popup pour cette session sans marquer l'utilisateur comme abonné
// (cas du bouton "Plus tard" ou de la fermeture manuelle).
export function clearWhatsAppPromptPending() {
  const current = getWhatsAppPromptStatus()
  if (current === 'pending') {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }
}