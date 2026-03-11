import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../shared/contexts/AuthContext'

export default function Accueil() {
  const { isAuthenticated } = useAuthContext()

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-extrabold text-gray-900 mb-4">
            Bienvenue sur <span className="text-blue-600">DGNAF</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Rejoignez notre communauté et gagnez des points en regardant des vidéos,
            parrainez vos amis et découvrez nos produits exclusifs.
          </p>

          <div className="flex justify-center space-x-4">
            {!isAuthenticated ? (
              <>
                <Link to="/register" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                  Rejoindre gratuitement
                </Link>
                <Link to="/login" className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold">
                  Se connecter
                </Link>
              </>
            ) : (
              <Link to="/dashboard" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                Aller au tableau de bord
              </Link>
            )}
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-4xl mb-4">🎥</div>
            <h3 className="text-xl font-bold mb-2">Regardez des vidéos</h3>
            <p className="text-gray-600">Gagnez des points en regardant nos vidéos hebdomadaires et permanentes.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-xl font-bold mb-2">Parrainez vos amis</h3>
            <p className="text-gray-600">Invitez vos proches et gagnez des points sur 2 niveaux.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-4xl mb-4">🛒</div>
            <h3 className="text-xl font-bold mb-2">Achetez nos produits</h3>
            <p className="text-gray-600">Découvrez notre boutique et gagnez des commissions.</p>
          </div>
        </div>
      </div>
    </div>
  )
}