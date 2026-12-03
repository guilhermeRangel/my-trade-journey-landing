import { presentationContent } from './content.ts'
import type { PresentationContent } from './types.ts'
import { VideoPlayer } from './VideoPlayer.tsx'
import { getYouTubeEmbedUrl, getYouTubePlaylistUrl } from './videos.ts'

interface PresentationSectionProps {
  content?: PresentationContent
}

export function PresentationSection({ content = presentationContent }: PresentationSectionProps) {
  const videoSrc = content.videoSrc?.trim()
  const localVideoUrl = videoSrc ? `${import.meta.env.BASE_URL}${videoSrc.replace(/^\/+/, '')}` : null
  const embedUrl = getYouTubeEmbedUrl(content.videoId)
  const playlistUrl = getYouTubePlaylistUrl(content.playlistId)
  const hasVideo = Boolean(localVideoUrl || embedUrl)
  if (!hasVideo && !playlistUrl) return null

  const description = [
    hasVideo && content.videoDescription,
    playlistUrl && content.playlistDescription,
  ].filter(Boolean).join(' ')

  return (
    <section
      className="presentation-section presentation-section--with-video"
      id="apresentacao"
      aria-labelledby="presentation-title"
    >
      <h2 className="presentation-heading" id="presentation-title">{content.title}</h2>
      <div className="presentation-media">
        {localVideoUrl ? (
          <div className="video-preview">
            <video
              className="video-player"
              src={localVideoUrl}
              controls
              playsInline
              preload="none"
              aria-label={content.playerTitle}
              title={content.playerTitle}
            >
              Seu navegador não suporta a reprodução deste vídeo.
            </video>
          </div>
        ) : embedUrl ? (
          <VideoPlayer key={embedUrl} embedUrl={embedUrl} title={content.playerTitle} playLabel={content.playLabel} />
        ) : (
          <div className="video-preview presentation-video-placeholder">
            <span>{content.unavailableVideoLabel}</span>
          </div>
        )}
      </div>
      <div className="presentation-copy">
        <p>{description}</p>
        {playlistUrl && (
          <a className="presentation-playlist-link" href={playlistUrl} target="_blank" rel="noopener noreferrer">
            {content.playlistLinkLabel} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </section>
  )
}
