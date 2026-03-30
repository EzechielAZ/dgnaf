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

  useEffect(() => {
    mountedRef.current = true

    const resolveAuthInit = () => {
      if (mountedRef.current) {
        setLoading(false)
      }
      initializedRef.current = true
    }

    // Sécurité : Si INITIAL_SESSION ne répond pas après 8s (ex: problème réseau)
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
            // Ne bloque pas l'app sur le chargement du profil
            loadUserProfile(session.user.id)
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
            loadUserProfile(session.user.id)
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

  const updateProfile = async (updates) => {
    if (!user) return { success: false, error: 'Non authentifié' }

    setLoading(true)
    try {
      const { data, error: updateError } = await authService.updateProfile(user.id, updates)
      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return { success: false, error: updateError }
      }

      setProfile(data)
      setLoading(false)
      return { success: true, data }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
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
      isAuthenticated,
      isAdmin: profile?.role === 'admin'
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