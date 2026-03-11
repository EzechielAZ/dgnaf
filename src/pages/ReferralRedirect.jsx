import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { referralService } from '../features/referral/services/referralService'

export default function ReferralRedirect() {
  const { module, code } = useParams()
  const [validating, setValidating] = useState(true)
  const [error, setError] = useState(null)
  const [sponsor, setSponsor] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const validateAndRedirect = async () => {
      // Valider le code
      const { valid, user } = await referralService.validateReferralCode(code, module)
      
      if (!valid) {
        setError('Ce lien de parrainage n\'est pas valide.')
        setValidating(false)
        return
      }

      setSponsor(user)
      
      // Stocker le code dans sessionStorage pour l'utiliser lors de l'inscription
      sessionStorage.setItem('pendingReferral', JSON.stringify({
        code,
        module,
        sponsorName: user.nom_complet
      }))

      // Rediriger vers l'inscription après 2 secondes
      setTimeout(() => {
        navigate('/register?ref=parrainage')
      }, 2000)
    }

    validateAndRedirect()
  }, [module, code, navigate])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => navigate('/register')}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Inscription sans parrainage
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        {validating ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Vérification du lien de parrainage...</p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-2">Lien valide !</h2>
            <p className="text-gray-600 mb-4">
              Vous allez être parrainé par <span className="font-bold">{sponsor?.nom_complet}</span>
            </p>
            <p className="text-sm text-gray-500">Redirection vers l'inscription...</p>
          </>
        )}
      </div>
    </div>
  )
}