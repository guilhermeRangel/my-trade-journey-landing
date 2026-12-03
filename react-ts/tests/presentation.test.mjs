import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { presentationContent } from '../src/features/video-gallery/content.ts'
import { getYouTubeEmbedUrl, getYouTubePlaylistUrl } from '../src/features/video-gallery/videos.ts'

let viteServer
let PresentationSection

before(async () => {
  // Usa o compilador já instalado para renderizar o componente TSX sem navegador.
  viteServer = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' })
  const module = await viteServer.ssrLoadModule('/src/features/video-gallery/PresentationSection.tsx')
  PresentationSection = module.PresentationSection
})

after(async () => { await viteServer?.close() })

function renderPresentation(videoId, playlistId, videoSrc = '') {
  return renderToStaticMarkup(createElement(PresentationSection, {
    content: { ...presentationContent, videoId, playlistId, videoSrc },
  }))
}

test('apresentação fica totalmente oculta sem IDs ou com IDs inválidos', () => {
  assert.equal(renderPresentation('', ''), '')
  assert.equal(renderPresentation(undefined, undefined), '')
  assert.equal(renderPresentation('invalid', 'https://example.com/playlist'), '')
})

test('somente vídeo mostra apresentação e botão, sem player antecipado nem texto de playlist', () => {
  const html = renderPresentation('ABCDEFGHIJK', '')
  assert.ok(html.includes(presentationContent.title))
  assert.ok(html.includes(presentationContent.videoDescription))
  assert.ok(html.includes(presentationContent.playLabel))
  assert.ok(!html.includes(presentationContent.playlistDescription))
  assert.ok(!html.includes('presentation-playlist-link'))
  assert.ok(!html.includes('<iframe'))
  assert.ok(!html.includes('<img'))
  assert.ok(!html.includes('https://'))
})

test('somente playlist mantém espaço identificado para o vídeo, sem reprodução indisponível', () => {
  const html = renderPresentation('', 'PL_TEST_PRESENTATION')
  assert.ok(html.includes('https://www.youtube.com/playlist?list=PL_TEST_PRESENTATION'))
  assert.ok(html.includes('target="_blank"'))
  assert.ok(html.includes('rel="noopener noreferrer"'))
  assert.ok(html.includes(presentationContent.playlistDescription))
  assert.ok(!html.includes(presentationContent.videoDescription))
  assert.ok(html.includes('presentation-section--with-video'))
  assert.ok(html.includes('presentation-media'))
  assert.ok(html.includes(presentationContent.unavailableVideoLabel))
  assert.ok(!html.includes('video-play-button'))
  assert.ok(!html.includes('<video'))
  assert.ok(!html.includes('<iframe'))
})

test('vídeo local tem controles nativos sem autoplay ou pré-carregamento e tem prioridade sobre YouTube', () => {
  const html = renderPresentation('ABCDEFGHIJK', 'PL_TEST_PRESENTATION', '/apresentacao.mp4')
  assert.ok(html.includes('<video'))
  assert.ok(html.includes('src="/apresentacao.mp4"'))
  assert.ok(html.includes('controls=""'))
  assert.ok(html.includes('playsInline=""'))
  assert.ok(html.includes('preload="none"'))
  assert.ok(html.includes(`aria-label="${presentationContent.playerTitle}"`))
  assert.ok(!html.includes('autoPlay'))
  assert.ok(!html.includes('<iframe'))
  assert.ok(!html.includes('video-play-button'))
  assert.ok(!html.includes(presentationContent.unavailableVideoLabel))
})

test('vídeo e playlist mostram o texto completo com um botão de vídeo e um link, sem iframe inicial', () => {
  const html = renderPresentation('ABCDEFGHIJK', 'PL_TEST_PRESENTATION')
  assert.ok(html.includes(`${presentationContent.videoDescription} ${presentationContent.playlistDescription}`))
  assert.ok(html.includes(presentationContent.playLabel))
  assert.ok(html.includes(presentationContent.playlistLinkLabel))
  assert.equal((html.match(/<button/g) ?? []).length, 1)
  assert.equal((html.match(/<a /g) ?? []).length, 1)
  assert.ok(!html.includes('<iframe'))
})

test('IDs de vídeo são normalizados e não aceitam URLs ou caracteres arbitrários', () => {
  assert.equal(getYouTubeEmbedUrl(' ABCDEFGHIJK '), 'https://www.youtube-nocookie.com/embed/ABCDEFGHIJK')
  for (const id of [undefined, null, '', 'short', 'ABCDEFGHIJKL', 'ABCDEFGHIJ!', 'https://youtu.be/ABCDEFGHIJK']) {
    assert.equal(getYouTubeEmbedUrl(id), null)
  }
})

test('IDs de playlist geram somente links do YouTube, com tamanho e caracteres limitados', () => {
  assert.equal(getYouTubePlaylistUrl(' PL_TEST_PRESENTATION '), 'https://www.youtube.com/playlist?list=PL_TEST_PRESENTATION')
  for (const id of [undefined, null, '', ' ', 'https://example.com', 'PL_x&redirect=evil', '<script>', 'a'.repeat(101)]) {
    assert.equal(getYouTubePlaylistUrl(id), null)
  }
})
