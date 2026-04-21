import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../../features/auth'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [error, setError] = useState(null)

  const navigate = useNavigate()
  const profileLoadingRef = useRef(false)
  const profileRef = useRef(null)       // miroir non-stale de `profile`
  const userRef = useRef(null)          // miroir non-stale de `user`
  const mountedRef = useRef(true)
  const initializedRef = useRef(false)

  // ─────────────────────────────────────────────────────────────
  // Vérification de l'âge
  // ─────────────────────────────────────────────────────────────
  const isAdult = useCallback(() => {
    if (!profile?.date_naissance) return null
    const birthDate = new Date(profile.date_naissance)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const m = today.getMonth() - birthDate.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--
    return age >= 18
  }, [profile?.date_naissance])

  const isProfileComplete = useCallback(() => {
    return !!(profile?.date_naissance && profile?.pays)
  }, [profile?.date_naissance, profile?.pays])

  // ─────────────────────────────────────────────────────────────
  // Setters synchronisés (state + ref d'un coup)
  // ─────────────────────────────────────────────────────────────
  const setProfileSynced = useCallback((data) => {
    profileRef.current = data
    setProfile(data)
  }, [])

  const setUserSynced = useCallback((u) => {
    userRef.current = u
    setUser(u)
  }, [])

  // ─────────────────────────────────────────────────────────────
  // Chargement du profil utilisateur
  // ─────────────────────────────────────────────────────────────
  const loadUserProfile = useCallback(async (userId) => {
    if (!userId) return
    if (profileLoadingRef.current) return  // guard de concurrence

    profileLoadingRef.current = true
    if (mountedRef.current) setProfileLoading(true)

    try {
      const { data, error: profileError } = await authService.getUserProfile(userId)
      if (!profileError && data && mountedRef.current) {
        setProfileSynced(data)
      }
    } catch (err) {
      if (mountedRef.current) {
        console.error('[AuthContext] Profil non chargé:', err)
      }
    } finally {
      profileLoadingRef.current = false
      if (mountedRef.current) setProfileLoading(false)
    }
  }, [setProfileSynced])

  // ─────────────────────────────────────────────────────────────
  // Rafraîchissement du profil (appelé après mise à jour)
  // ─────────────────────────────────────────────────────────────
  const refreshProfile = useCallback(async () => {
    if (!userRef.current?.id) return
    if (mountedRef.current) setProfileLoading(true)
    try {
      const { data, error: profileError } = await authService.getUserProfile(userRef.current.id)
      if (!profileError && data && mountedRef.current) {
        setProfileSynced(data)
      }
    } catch (err) {
      console.error('[AuthContext] Erreur refresh profil:', err)
    } finally {
      if (mountedRef.current) setProfileLoading(false)
    }
  }, [setProfileSynced])

  // ─────────────────────────────────────────────────────────────
  // Mise à jour du profil
  // ─────────────────────────────────────────────────────────────
  const updateProfile = useCallback(async (updates) => {
    if (!userRef.current) return { success: false, error: 'Non authentifié' }

    setLoading(true)
    try {
      const { data, error: updateError } = await authService.updateProfile(userRef.current.id, updates)
      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return { success: false, error: updateError }
      }
      await refreshProfile()
      setLoading(false)
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
  }, [refreshProfile])

  // ─────────────────────────────────────────────────────────────
  // Auth state change
  // ─────────────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true

    const resolveAuthInit = () => {
      if (mountedRef.current) setLoading(false)
      initializedRef.current = true
    }

    // Filet de sécurité universel — si loading n'a jamais été résolu
    // (INITIAL_SESSION manqué en prod, getUserProfile qui hang), on libère
    // au bout de 8s dans tous les cas.
    const initTimeout = setTimeout(() => {
      if (mountedRef.current) {
        if (!initializedRef.current) {
          console.warn('[AuthContext] Timeout fallback — INITIAL_SESSION jamais reçu')
          setUserSynced(prev => (prev === undefined ? null : prev))
          initializedRef.current = true
        }
        setLoading(false)
      }
    }, 8000)

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mountedRef.current) return

        console.log('[AuthContext] event:', event, '| user:', session?.user?.id ?? null)

        // ── TOKEN_REFRESHED ──────────────────────────────────────
        // Retour d'onglet, token renouvelé silencieusement.
        // On ne touche pas au profil s'il est déjà là.
        if (event === 'TOKEN_REFRESHED') {
          if (session?.user) {
            setUserSynced(session.user)
            if (!profileRef.current && !profileLoadingRef.current) {
              loadUserProfile(session.user.id) // sans await
            }
          }
          return
        }

        // ── SIGNED_IN ────────────────────────────────────────────
        // En production (Vercel), INITIAL_SESSION peut ne jamais arriver
        // (émis avant que le listener soit enregistré). SIGNED_IN joue alors
        // le rôle d'init.
        //
        // RÈGLE CLÉ : resolveAuthInit() est appelé IMMÉDIATEMENT dès que
        // l'identité user est connue — SANS attendre loadUserProfile.
        // loadUserProfile peut prendre plusieurs secondes (cold start Supabase).
        // profileLoading gère le spinner de manière indépendante de loading.
        if (event === 'SIGNED_IN') {
          if (session?.user) {
            const isSameUser = session.user.id === userRef.current?.id
            const profileAlreadyLoaded = !!profileRef.current

            if (isSameUser && profileAlreadyLoaded) {
              // Même utilisateur, profil déjà en mémoire → aucun setState, aucun re-render
              resolveAuthInit()
              return
            }

            // Nouvel utilisateur ou profil absent → reset + rechargement
            setUserSynced(session.user)
            setProfileSynced(null)
            resolveAuthInit()                // ← résout loading IMMÉDIATEMENT
            loadUserProfile(session.user.id) // ← sans await, profileLoading prend le relais
          } else {
            resolveAuthInit()
          }
          return
        }

        // ── INITIAL_SESSION ──────────────────────────────────────
        if (event === 'INITIAL_SESSION') {
          if (session?.user) {
            setUserSynced(session.user)
            setProfileSynced(null)
            resolveAuthInit()                // ← résout loading IMMÉDIATEMENT
            loadUserProfile(session.user.id) // ← sans await
          } else {
            setUserSynced(null)
            setProfileSynced(null)
            resolveAuthInit()
          }
          clearTimeout(initTimeout)
          return
        }

        // ── SIGNED_OUT ───────────────────────────────────────────
        if (event === 'SIGNED_OUT') {
          setUserSynced(null)
          setProfileSynced(null)
          profileLoadingRef.current = false
          resolveAuthInit()
          return
        }

        if (session?.user) {
          setUserSynced(session.user)
        }
      }
    )

    return () => {
      mountedRef.current = false
      clearTimeout(initTimeout)
      subscription.unsubscribe()
    }
  }, [loadUserProfile, setProfileSynced, setUserSynced])

  // ─────────────────────────────────────────────────────────────
  // Login, Register, Logout
  // ─────────────────────────────────────────────────────────────
  const login = async (credentials) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: signInError } = await authService.signIn(credentials)
      if (signInError) {
        setError(signInError.message)
        setLoading(false)
        return { success: false, error: signInError }
      }
      if (data?.user) {
        navigate('/dashboard')
        return { success: true, data }
      }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
    setLoading(false)
    return { success: false, error: new Error('Aucune session reçue') }
  }

  const register = async (userData) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: signUpError } = await authService.signUp(userData)
      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
        return { success: false, error: signUpError }
      }
      navigate('/login?registered=true')
      setLoading(false)
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
  }

  const logout = async () => {
    setLoading(true)
    try {
      await authService.signOut()
      navigate('/login')
    } catch (err) {
      console.error('Erreur logout:', err)
      setLoading(false)
    }
  }

  const isAuthenticated = user != null && user !== undefined

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      profileLoading,
      error,
      login,
      register,
      logout,
      updateProfile,
      refreshProfile,
      isAuthenticated,
      isAdmin: profile?.role === 'admin',
      isAdult,
      isProfileComplete,
      userAge: profile?.date_naissance ? (() => {
        const birth = new Date(profile.date_naissance)
        const today = new Date()
        let age = today.getFullYear() - birth.getFullYear()
        const m = today.getMonth() - birth.getMonth()
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
        return age
      })() : null
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuthContext doit être utilisé dans AuthProvider')
  return context
}