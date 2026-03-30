// features/ecommerce/components/ProductDetail/VideoSection.js
import { useState } from 'react'
import { IconPlay, IconPlayFill } from './icons'
import VideoPlayer from './VideoPlayer'

export default function VideoSection({ videos }) {
  const [selectedVideo, setSelectedVideo] = useState(videos?.[0] || null)

  if (!videos || videos.length === 0) return null

  return (
    <div className="pd-videos">
      <div className="pd-section-head">
        <span className="pd-section-icon"><IconPlay /></span>
        <span className="pd-section-label">Vidéos de présentation</span>
        <span className="pd-section-count">{videos.length}</span>
      </div>
      <div className="pd-section-sep" />

      <div className="pd-video-list">
        {videos.map((video) => {
          const active = selectedVideo?.id === video.id
          return (
            <button
              key={video.id}
              className={`pd-video-item ${active ? 'pd-video-active' : ''}`}
              onClick={() => setSelectedVideo(video)}
            >
              <div className={`pd-video-thumb ${active ? 'pd-video-thumb-active' : ''}`}>
                <IconPlayFill />
              </div>
              <div className="pd-video-info">
                <span className="pd-video-title">{video.titre}</span>
                <span className="pd-video-sub">Cliquez pour visionner</span>
              </div>
              {active && <span className="pd-video-pip" />}
            </button>
          )
        })}
      </div>

      {selectedVideo && (
        <div className="pd-player">
          <VideoPlayer video={selectedVideo} />
        </div>
      )}
    </div>
  )
}