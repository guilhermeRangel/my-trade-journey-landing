export interface GalleryVideo {
  id: string
  title: string
  description: string
  youtubeId: string | null
}

export interface VideoSectionContent {
  title: string
  subtitle: string
  videos: readonly GalleryVideo[]
}

export interface ConfiguredVideo extends GalleryVideo {
  youtubeId: string
  embedUrl: string
}

export interface PresentationContent {
  videoSrc?: string
  videoId?: string | null
  playlistId?: string | null
  title: string
  videoDescription: string
  playlistDescription: string
  playlistLinkLabel: string
  playLabel: string
  playerTitle: string
  unavailableVideoLabel: string
}
