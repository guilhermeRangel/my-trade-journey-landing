import type { ConfiguredVideo, GalleryVideo } from './types.ts'

const YOUTUBE_VIDEO_ID_LENGTH = 11
const YOUTUBE_ID_CHARACTERS = /^[a-zA-Z0-9_-]+$/
const MAX_YOUTUBE_PLAYLIST_ID_LENGTH = 100

export function getYouTubeEmbedUrl(videoId?: string | null): string | null {
  const normalizedId = videoId?.trim()
  if (!normalizedId || normalizedId.length !== YOUTUBE_VIDEO_ID_LENGTH || !YOUTUBE_ID_CHARACTERS.test(normalizedId)) {
    return null
  }
  return `https://www.youtube-nocookie.com/embed/${normalizedId}`
}

export function getYouTubePlaylistUrl(playlistId?: string | null): string | null {
  const normalizedId = playlistId?.trim()
  if (!normalizedId || normalizedId.length > MAX_YOUTUBE_PLAYLIST_ID_LENGTH || !YOUTUBE_ID_CHARACTERS.test(normalizedId)) {
    return null
  }
  return `https://www.youtube.com/playlist?list=${encodeURIComponent(normalizedId)}`
}

export function getConfiguredVideos(videos: readonly GalleryVideo[]): ConfiguredVideo[] {
  return videos.flatMap((video) => {
    const youtubeId = video.youtubeId?.trim()
    const embedUrl = getYouTubeEmbedUrl(youtubeId)
    if (!youtubeId || !embedUrl) return []
    return [{
      ...video,
      youtubeId,
      embedUrl,
    }]
  })
}
