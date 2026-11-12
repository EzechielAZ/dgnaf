import { useState, useEffect } from 'react'
import { HashLoader } from 'react-spinners'
import { useAdServer } from '../hooks/useAdServer'
import AdPlayer from './AdPlayer'

export default function VideoWithAds({ videoId, children, enabled = true }) {
  const { ad, loading, finalize } = useAdServer(videoId, { enabled })
  const [showAd, setShowAd] = useState(false)
  const [adFinished, setAdFinished] = useState(false)

  useEffect(() => {
    if (ad && !adFinished) setShowAd(true)
  }, [ad, adFinished])

  const handleAdComplete = async ({ statut, watched_seconds, cta_clicked }) => {
    await finalize({ statut, watched_seconds, cta_clicked })
    setShowAd(false)
    setAdFinished(true)
  }

  // Pendant la sélection, on affiche un loader discret
  if (loading && enabled && !adFinished) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: '#000',
      }}>
        <HashLoader color="#6C3FC8" size={36} />
      </div>
    )
  }

  if (showAd && ad) {
    return <AdPlayer ad={ad} onComplete={handleAdComplete} />
  }

  return children
}