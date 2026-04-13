import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../../features/auth'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(undefined) // undefined = pas encore initialisé
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const navigate = useNavigate()
  const profileLoadingRef = useRef(false)
  const mountedRef = useRef(true)
  const initializedRef = useRef(false)

  // ─────────────────────────────────────────────────────────────
  // Vérification de l'âge
  // ─────────────────────────────────────────────────────────────
  const isAdult = useCallback(() => {
    if (!profile?.date_naissance) return null // null = non défini
    const birthDate = new Date(profile.date_naissance)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const m = today.getMonth() - birthDate.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--
    return age >= 18
  }, [profile?.date_naissance])

  // Vérifie si le profil est complet (date de naissance renseignée)
  const isProfileComplete = useCallback(() => {
    return !!(profile?.date_naissance && profile?.pays)
  }, [profile?.date_naissance, profile?.pays])

  // ─────────────────────────────────────────────────────────────
  // Chargement du profil utilisateur
  // ─────────────────────────────────────────────────────────────
  const loadUserProfile = useCallback(async (userId) => {
    if (!userId || profileLoadingRef.current) return

    profileLoadingRef.current = true
    try {
      const { data, error: profileError } = await authService.getUserProfile(userId)
      if (!profileError && data && mountedRef.current) {
        setProfile(data)
      }
    } catch (err) {
      if (mountedRef.current) {
        console.error('[AuthContext] Profil non chargé:', err)
      }
    } finally {
      profileLoadingRef.current = false
    }
  }, [])

  // ─────────────────────────────────────────────────────────────
  // Rafraîchissement du profil (appelé après mise à jour)
  // ─────────────────────────────────────────────────────────────
  const refreshProfile = useCallback(async () => {
    if (!user?.id) return
    try {
      const { data, error: profileError } = await authService.getUserProfile(user.id)
      if (!profileError && data && mountedRef.current) {
        setProfile(data)
      }
    } catch (err) {
      console.error('[AuthContext] Erreur refresh profil:', err)
    }
  }, [user?.id])

  // ─────────────────────────────────────────────────────────────
  // Mise à jour du profil (date de naissance, etc.)
  // ─────────────────────────────────────────────────────────────
  const updateProfile = useCallback(async (updates) => {
    if (!user) return { success: false, error: 'Non authentifié' }

    setLoading(true)
    try {
      const { data, error: updateError } = await authService.updateProfile(user.id, updates)
      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return { success: false, error: updateError }
      }

      // Recharger le profil complet
      await refreshProfile()
      setLoading(false)
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
  }, [user, refreshProfile])

  // ─────────────────────────────────────────────────────────────
  // Auth state change
  // ─────────────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true

    const resolveAuthInit = () => {
      if (mountedRef.current) {
        setLoading(false)
      }
      initializedRef.current = true
    }

    // Sécurité : Timeout 8s
    const initTimeout = setTimeout(() => {
      if (!initializedRef.current && mountedRef.current) {
        console.warn('[AuthContext] Timeout INITIAL_SESSION, fallback anonyme')
        setUser(prev => (prev === undefined ? null : prev))
        setLoading(false)
        initializedRef.current = true
      }
    }, 8000)

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mountedRef.current) return

        console.log('[AuthContext] event:', event, '| user:', session?.user?.id ?? null)

        if (event === 'TOKEN_REFRESHED') {
          if (session?.user) setUser(session.user)
          return
        }

        if (event === 'INITIAL_SESSION') {
          if (session?.user) {
            setUser(session.user)
            setProfile(null)
            await loadUserProfile(session.user.id)
          } else {
            setUser(null)
            setProfile(null)
          }
          clearTimeout(initTimeout)
          resolveAuthInit()
          return
        }

        if (event === 'SIGNED_IN') {
          if (session?.user) {
            setUser(session.user)
            setProfile(null)
            await loadUserProfile(session.user.id)
          }
          resolveAuthInit()
          return
        }

        if (event === 'SIGNED_OUT') {
          setUser(null)
          setProfile(null)
          resolveAuthInit()
          return
        }

        if (session?.user) {
          setUser(session.user)
        }
      }
    )

    return () => {
      mountedRef.current = false
      clearTimeout(initTimeout)
      subscription.unsubscribe()
    }
  }, [loadUserProfile])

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
      error,
      login,
      register,
      logout,
      updateProfile,
      refreshProfile,
      isAuthenticated,
      isAdmin: profile?.role === 'admin',
      // Nouvelles fonctions
      isAdult,               // true/false/null (null = non défini)
      isProfileComplete,     // true/false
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