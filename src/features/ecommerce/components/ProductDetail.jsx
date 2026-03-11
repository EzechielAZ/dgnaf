import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function ProductDetail({ product, videos, onAddToCart }) {
  const [quantity, setQuantity] = useState(1)
  const [selectedVideo, setSelectedVideo] = useState(videos?.[0] || null)
  const navigate = useNavigate()

  const handleAddToCart = () => {
    onAddToCart(product, quantity)
    navigate('/boutique?added=true')
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Colonne gauche : Image et vidéo */}
        <div>
          {/* Image principale */}
          <div className="aspect-w-1 aspect-h-1 bg-gray-100 rounded-lg mb-4">
            {product.image_principale ? (
              <img
                src={product.image_principale}
                alt={product.nom}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <span className="text-6xl text-gray-400">📦</span>
              </div>
            )}
          </div>

          {/* Vidéos du produit */}
          {videos && videos.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Vidéos de présentation</h3>
              <div className="space-y-2">
                {videos.map(video => (
                  <button
                    key={video.id}
                    onClick={() => setSelectedVideo(video)}
                    className={`w-full text-left p-3 rounded flex items-center space-x-3 ${
                      selectedVideo?.id === video.id
                        ? 'bg-blue-100 border-2 border-blue-500'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-2xl">🎥</span>
                    <div>
                      <p className="font-medium">{video.titre}</p>
                      <p className="text-sm text-gray-500">Cliquez pour voir</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Lecteur vidéo (simplifié pour l'instant) */}
              {selectedVideo && (
                <div className="mt-4 p-4 bg-gray-900 rounded-lg">
                  <p className="text-white text-center py-8">
                    🎬 Lecteur vidéo - {selectedVideo.titre}
                    <br />
                    <span className="text-sm text-gray-400">
                      (Intégration du lecteur à venir)
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Colonne droite : Infos produit */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.nom}</h1>
          
          <div className="flex items-center space-x-4 mb-4">
            <span className="text-3xl font-bold text-blue-600">
              {product.prix_vente?.toLocaleString()} FCFA
            </span>
            <span className={`px-3 py-1 rounded-full text-sm ${
              product.stock > 0
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {product.stock > 0 ? `En stock (${product.stock})` : 'Rupture de stock'}
            </span>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-line">
              {product.description_detaillee || product.description_courte}
            </p>
          </div>

          {/* Quantité et achat */}
          {product.stock > 0 && (
            <div className="border-t pt-6">
              <div className="flex items-center space-x-4 mb-4">
                <label className="font-medium">Quantité :</label>
                <div className="flex items-center border rounded">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200"
                  >
                    -
                  </button>
                  <span className="px-4 py-1">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200"
                  >
                    +
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  Max: {product.stock}
                </span>
              </div>

              <button
                onClick={handleAddToCart}
                className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold"
              >
                Ajouter au panier
              </button>
            </div>
          )}

          {/* Points à gagner */}
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">
              💡 En regardant les vidéos de présentation de ce produit, vous gagnez des points !
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}