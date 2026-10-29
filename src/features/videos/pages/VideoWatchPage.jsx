// features/videos/pages/VideoWatchPage.jsx
import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useVideos } from '../hooks/useVideos'
import { useAuthContext } from '../../../shared/contexts/AuthContext'
import { videoService } from '../services/videoService'
import VideoPlayer from '../components/VideoPlayer'

export default function VideoWatchPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const { currentVideo, loading, error, loadVideo, finishWatching } = useVideos()

  useEffect(() => {
    if (id) {
      loadVideo(id)
    }
  }, [id, loadVideo])

  const handleFinish = async (timeWatched) => {
    const result = await finishWatching(timeWatched)
    if (!result.success) return

    // ── Vérifie si la suivante est débloquée ────────────────
    try {
      if (!user) {
        navigate('/videos?watched=true')
        return
      }

      const { data: freshVideos } = await videoService.getAvailableVideos(user.id)
      const currentPos = currentVideo?.sequence_position

      if (currentPos != null) {
        const nextVideo = freshVideos?.find(v => v.sequence_position === currentPos + 1)
        if (nextVideo) {
          if (nextVideo.sequence?.unlocked) {
            toast.success('Vidéo suivante débloquée !', {
              duration: 5000,
              action: {
                label: 'Voir',
                onClick: () => navigate(`/videos/${nextVideo.id}`),
              },
            })
          } else if (nextVideo.sequence?.unlocks_at) {
            const date = new Date(nextVideo.sequence.unlocks_at)
            toast.info(
              `Vidéo suivante disponible le ${date.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                hour: '2-digit',
                minute: '2-digit',
              })}`,
              { duration: 5000 }
            )
          } else if (nextVideo.sequence?.reason === 'previous_not_watched') {
            // Cas fallback (ne devrait pas arriver juste après avoir fini la courante)
            toast.info('Terminez les vidéos précédentes pour continuer le parcours')
          }
        }
      }
    } catch (e) {
      console.error('[VideoWatch] next video check failed:', e)
    }

    // Redirection après visionnage
    navigate('/videos?watched=true')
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