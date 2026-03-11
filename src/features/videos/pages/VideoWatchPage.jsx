import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useVideos } from '../hooks/useVideos'
import VideoPlayer from '../components/VideoPlayer'

export default function VideoWatchPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentVideo, loading, error, loadVideo, finishWatching } = useVideos()

  useEffect(() => {
    if (id) {
      loadVideo(id)
    }
  }, [id, loadVideo])

  const handleFinish = async (timeWatched) => {
    const result = await finishWatching(timeWatched)
    if (result.success) {
      // Redirection après visionnage
      navigate('/videos?watched=true')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error || !currentVideo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error || 'Vidéo non trouvée'}</p>
          <button
            onClick={() => navigate('/videos')}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retour aux vidéos
          </button>
        </div>
      </div>
    )
  }

  if (currentVideo.alreadyWatched) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-yellow-600 mb-4">Vous avez déjà regardé cette vidéo</p>
          <button
            onClick={() => navigate('/videos')}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Voir d'autres vidéos
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-4xl mx-auto py-6 px-4">
        <button
          onClick={() => navigate('/videos')}
          className="mb-4 text-white hover:text-gray-300"
        >
          ← Retour aux vidéos
        </button>
        
        <h1 className="text-2xl font-bold text-white mb-4">{currentVideo.titre}</h1>
        
        <VideoPlayer video={currentVideo} onFinish={handleFinish} />
        
        <div className="mt-4 text-gray-300">
          <p>{currentVideo.description}</p>
        </div>
      </div>
    </div>
  )
}