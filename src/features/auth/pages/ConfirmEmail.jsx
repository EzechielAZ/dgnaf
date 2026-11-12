import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { HashLoader } from 'react-spinners'
import { supabase } from '../../../shared/lib/supabase'

export default function ConfirmEmail() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying') // 'verifying' | 'error'

  useEffect(() => {
    const verifyToken = async () => {
      const token_hash = searchParams.get('token_hash')
      const type = searchParams.get('type')
      const next = searchParams.get('redirect_to') || '/reset-password'

      if (!token_hash || !type) {
        setStatus('error')
        return
      }

      try {
        // Validation du jeton OTP généré par Supabase
        const { error } = await supabase.auth.verifyOtp({
          type: type, // 'invite', 'recovery', etc.
          token_hash,
        })

        if (error) {
          console.error('Erreur de vérification OTP:', error)
          setStatus('error')
        } else {
          // Succès : la session est créée, on redirige vers la page finale
          navigate(next, { replace: true })
        }
      } catch (err) {
        console.error('Erreur inattendue:', err)
        setStatus('error')
      }
    }

    verifyToken()
  }, [searchParams, navigate])

  // ── État d'erreur ──
  if (status === 'error') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#080610] text-white px-6">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-3 text-center">Lien invalide ou expiré</h2>
        <p className="text-white/40 text-center max-w-sm mb-8 text-sm leading-relaxed">
          Ce lien d'invitation a expiré ou a déjà été utilisé. Veuillez demander une nouvelle invitation.
        </p>
        <Link 
          to="/login" 
          className="px-6 py-3 bg-gradient-to-r from-[#6C3FC8] to-[#2B6FE8] rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Retour à la connexion
        </Link>
      </div>
    )
  }

  // ── État de chargement ──
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#080610]">
      <HashLoader color="#6C3FC8" size={45} />
      <p className="mt-6 text-white/40 text-sm font-medium animate-pulse">
        Vérification de votre invitation...
      </p>
    </div>
  )
}