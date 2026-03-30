// features/ecommerce/components/ProductDetail/VideoPlayer.js
export default function VideoPlayer({ video }) {
  if (!video || !video.url) return null

  const url = video.url

  // YouTube
  if (url.includes('youtube.com/watch') || url.includes('youtu.be/')) {
    let videoId = ''
    if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1].split('?')[0]
    } else if (url.includes('youtube.com/watch')) {
      const urlParams = new URLSearchParams(url.split('?')[1])
      videoId = urlParams.get('v')
    }
    if (videoId) {
      return (
        <div className="pd-player-iframe">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title={video.titre}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )
    }
  }

  // Vimeo
  if (url.includes('vimeo.com/')) {
    const videoId = url.split('vimeo.com/')[1].split('?')[0]
    return (
      <div className="pd-player-iframe">
        <iframe
          src={`https://player.vimeo.com/video/${videoId}`}
          title={video.titre}
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  // Vidéo directe
  return (
    <video controls className="pd-player-video">
      <source src={url} type="video/mp4" />
      Votre navigateur ne supporte pas la lecture vidéo.
    </video>
  )
}