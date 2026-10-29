import { useEffect, useMemo, useState } from 'react'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { supabase } from '../../../shared/lib/supabase'
import styles from './WelcomeBanner.module.css'

const ROLE_LABELS = {
  admin: 'Administrateur',
  ambassadeur: 'Ambassadeur',
  user: 'Membre',
}

const TZ = 'Africa/Porto-Novo' // Bénin

function getGreeting() {
  // Force le fuseau du Bénin (évite les décalages d'horloge système)
  const hourStr = new Intl.DateTimeFormat('fr-FR', {
    timeZone: TZ,
    hour: 'numeric',
    hour12: false,
  }).format(new Date())
  const hour = parseInt(hourStr, 10)
  if (hour < 12) return 'Bonjour'
  if (hour < 18) return 'Bon après-midi'
  return 'Bonsoir'
}

function getToday() {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
}

export default function WelcomeBanner() {
  const { user } = useAuthContext()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) { setLoading(false); return }
    let cancelled = false

    supabase
      .from('users')
      .select('nom_complet, role')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (cancelled) return
        setProfile(data)
        setLoading(false)
      })

    return () => { cancelled = true }
  }, [user?.id])

  const { greeting, firstName, initials, roleLabel, today } = useMemo(() => {
    // Fallback immédiat : metadata full_name (évite le flash "Admin" pendant le chargement DB)
    const fullName =
      (profile?.nom_complet || '').trim() ||
      (user?.user_metadata?.full_name || '').trim() ||
      (user?.email?.split('@')[0] || '').trim()

    const parts = fullName.split(/\s+/).filter(Boolean)

    return {
      greeting: getGreeting(),
      firstName: parts[0] || 'Admin',
      initials: (parts.slice(0, 2).map(w => w[0]).join('') || 'A').toUpperCase(),
      roleLabel: profile?.role ? ROLE_LABELS[profile.role] || null : null,
      today: getToday(),
    }
  }, [profile, user])

  return (
    <div className={styles.welcome}>
      <div className={styles.content}>
        <div className={styles.eyebrow}>
          <span className={styles.dot} />
          <span>{today}</span>
        </div>

        <h1 className={styles.title}>
          {greeting}, <span className={styles.name}>{firstName}</span>
        </h1>

        {roleLabel && (
          <p className={styles.sub}>
            Vous êtes connecté en tant que{' '}
            <span className={styles.roleBadge}>{roleLabel}</span>
          </p>
        )}

        {loading && !roleLabel && (
          <p className={styles.sub}>
            <span className={styles.loadingText}>Chargement du profil…</span>
          </p>
        )}
      </div>

      <div className={styles.avatar} aria-hidden="true">
        {initials}
      </div>
    </div>
  )
}