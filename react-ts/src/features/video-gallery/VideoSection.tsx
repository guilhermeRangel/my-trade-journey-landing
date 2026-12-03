import { videoSectionContent } from './content.ts'
import { VideoGrid } from './VideoGrid.tsx'
import type { ConfiguredVideo } from './types.ts'
import './video-gallery.css'

interface VideoSectionProps {
  videos: readonly ConfiguredVideo[]
}

export function VideoSection({ videos }: VideoSectionProps) {
  if (videos.length === 0) return null

  return (
    <section className="video-section" id="videos" aria-labelledby="videos-title">
      <header className="video-section-header">
        <h2 id="videos-title">{videoSectionContent.title}</h2>
        <p>{videoSectionContent.subtitle}</p>
      </header>
      <VideoGrid videos={videos} />
    </section>
  )
}
