import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../../features/auth'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

// Singleton global — survit aux remontages de composants
let globalSubscription = null

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(undefined) // undefined = pas encore initialisé
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const profileLoadingRef = useRef(false)
  const mountedRef = useRef(true)
  // Track si l'initialisation initiale est faite (INITIAL_SESSION reçu)
  const initializedRef = useRef(false)

  const loadUserProfile = useCallback(async (userId) => {
    if (profileLoadingRef.current) return
    profileLoadingRef.current = true
    try {
      const { data, error } = await authService.getUserProfile(userId)
      if (!error && data && mountedRef.current) {
        setProfile(data)
      }
    } finally {
      profileLoadingRef.current = false
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true

    if (!globalSubscription) {
      const { data: authListener } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('[AuthContext] event:', event, '| user:', session?.user?.id ?? null)

          // TOKEN_REFRESHED : juste mettre à jour le user, ne pas toucher au loading
          if (event === 'TOKEN_REFRESHED') {
            if (session?.user && mountedRef.current) {
              setUser(session.user)
            }
            return
          }

          // INITIAL_SESSION : source de vérité au démarrage
          if (event === 'INITIAL_SESSION') {
            initializedRef.current = true
            if (session?.user) {
              setUser(session.user)
              // Charger le profil PUIS couper le loading
              await loadUserProfile(session.user.id)
            } else {
              setUser(null)
              setProfile(null)
            }
            if (mountedRef.current) setLoading(false)
            return
          }

          // SIGNED_IN : ignoré si INITIAL_SESSION n'est pas encore passé
          // (évite la race condition SIGNED_IN avant INITIAL_SESSION)
          if (event === 'SIGNED_IN') {
            if (!initializedRef.current) {
              // INITIAL_SESSION n'est pas encore passé, on attend qu'il arrive
              return
            }
            if (session?.user) {
              setUser(session.user)
              await loadUserProfile(session.user.id)
            }
            if (mountedRef.current) setLoading(false)
            return
          }

          // SIGNED_OUT
          if (event === 'SIGNED_OUT') {
            setUser(null)
            setProfile(null)
            if (mountedRef.current) setLoading(false)
            return
          }

          // PASSWORD_RECOVERY, USER_UPDATED, etc.
          if (session?.user && mountedRef.current) {
            setUser(session.user)
          }
        }
      )
      globalSubscription = authListener
    }

    return () => {
      mountedRef.current = false
      // Ne PAS détruire le listener global ici — il doit persister
    }
  }, [loadUserProfile])

  const login = async (credentials) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await authService.signIn(credentials)
      if (error) {
        setError(error.message)
        setLoading(false)
        return { success: false, error }
      }
      if (data?.user) {
        // Le listener SIGNED_IN va prendre le relai, navigate ici
        navigate('/dashboard')
        return { success: true, data }
      }
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return { success: false, error: err }
    }
    // Ne pas mettre setLoading(false) ici — le listener le fera
  }

  const register = async (userData) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await authService.signUp(userData)
      if (error) {
        setError(error.message)
        setLoading(false)
        return { success: false, error }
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
      // Le listener SIGNED_OUT va nettoyer user/profile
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
      const { data, error } = await authService.updateProfile(user.id, updates)
      if (error) {
        setError(error.message)
        setLoading(false)
        return { success: false, error }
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

  // isAuthenticated n'est true que quand user est défini (pas undefined ni null)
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