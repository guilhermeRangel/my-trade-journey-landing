import { useEffect, useRef, useState } from 'react'
import './video-gallery.css'

interface VideoPlayerProps {
  embedUrl: string
  title: string
  playLabel: string
}

export function VideoPlayer({ embedUrl, title, playLabel }: VideoPlayerProps) {
  const [hasStarted, setHasStarted] = useState(false)
  const playerRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (hasStarted) playerRef.current?.focus()
  }, [hasStarted])

  return (
    <div className="video-preview">
      {hasStarted ? (
        <iframe
          ref={playerRef}
          className="video-player"
          src={`${embedUrl}?autoplay=1`}
          title={title}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button className="video-play-button" type="button" onClick={() => setHasStarted(true)}>
          <svg className="video-play-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m9 6 9 6-9 6V6Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span>{playLabel}</span>
        </button>
      )}
    </div>
  )
}
