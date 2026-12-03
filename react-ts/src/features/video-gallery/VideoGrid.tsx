import type { ConfiguredVideo } from './types.ts'
import { VideoPlayer } from './VideoPlayer.tsx'

interface VideoGridProps {
  videos: readonly ConfiguredVideo[]
}

export function VideoGrid({ videos }: VideoGridProps) {
  return (
    <ul className="video-grid">
      {videos.map((video) => (
        <li className="video-card" key={video.id}>
          <VideoPlayer key={video.embedUrl} embedUrl={video.embedUrl} title={video.title} playLabel={`Assistir a ${video.title}`} />
          <div className="video-caption">
            <h3>{video.title}</h3>
            <p>{video.description}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
