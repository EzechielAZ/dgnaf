// Traduit les erreurs brutes Supabase Auth / Postgres en messages
// compréhensibles pour l'utilisateur final, en français.

export function translateAuthError(error) {
  if (!error) return 'Une erreur est survenue. Veuillez réessayer.'

  const msg = (error.message || '').toLowerCase()

  // ── Connexion ──────────────────────────────────────────────
  if (msg.includes('invalid login credentials')) {
    return 'Email ou mot de passe incorrect.'
  }
  if (msg.includes('email not confirmed')) {
    return "Merci de confirmer votre adresse email avant de vous connecter. Vérifiez votre boîte de réception (et vos spams)."
  }
  if (msg.includes('user not found')) {
    return 'Aucun compte trouvé avec cette adresse email.'
  }

  // ── Inscription ────────────────────────────────────────────
  if (msg.includes('user already registered') || msg.includes('already registered')) {
    return 'Un compte existe déjà avec cette adresse email.'
  }
  if (msg.includes('password should be at least')) {
    return 'Le mot de passe doit contenir au moins 6 caractères.'
  }
  if (msg.includes('unable to validate email address') || msg.includes('invalid email') || msg.includes('invalid format')) {
    return 'Adresse email invalide.'
  }
  if (msg.includes('signup') && msg.includes('disabled')) {
    return 'Les inscriptions sont temporairement désactivées. Merci de réessayer plus tard.'
  }

  // ── Contraintes de la table users (doublons) ─────────────────
  if (msg.includes('duplicate key')) {
    if (msg.includes('email')) return 'Cet email est déjà associé à un compte.'
    if (msg.includes('telephone')) return 'Ce numéro de téléphone est déjà associé à un compte.'
    return 'Ces informations sont déjà utilisées par un autre compte.'
  }

  // ── Limites de fréquence / réseau ────────────────────────────
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Trop de tentatives en peu de temps. Merci de patienter quelques minutes avant de réessayer.'
  }
  if (msg.includes('only request this once every')) {
    return 'Merci de patienter un instant avant de réessayer.'
  }
  if (msg.includes('network') || msg.includes('fetch failed') || msg.includes('failed to fetch')) {
    return 'Problème de connexion. Vérifiez votre connexion internet et réessayez.'
  }

  // ── Fallback générique ────────────────────────────────────────
  return 'Une erreur est survenue. Veuillez réessayer.'
}