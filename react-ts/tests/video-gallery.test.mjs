import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getConfiguredVideos } from '../src/features/video-gallery/videos.ts'

function video(id, youtubeId) {
  return { id, title: `Vídeo ${id}`, description: 'Conteúdo de teste.', youtubeId }
}

test('nenhum vídeo configurado produz uma lista vazia para ocultar a galeria', () => {
  assert.deepEqual(getConfiguredVideos([]), [])
  assert.deepEqual(getConfiguredVideos([
    video('empty', null),
    video('blank', ' '),
    video('short', 'abc'),
    video('url', 'https://youtu.be/ABCDEFGHIJK'),
    video('invalid', '<script>!!!'),
  ]), [])
})

test('um vídeo válido aparece sozinho e tem o ID normalizado sem alterar os dados originais', () => {
  const source = [video('empty', null), video('ready', ' ABCDEFGHIJK '), video('later', null)]
  const original = structuredClone(source)
  const configured = getConfiguredVideos(source)
  assert.equal(configured.length, 1)
  assert.equal(configured[0].id, 'ready')
  assert.equal(configured[0].youtubeId, 'ABCDEFGHIJK')
  assert.equal(configured[0].embedUrl, 'https://www.youtube-nocookie.com/embed/ABCDEFGHIJK')
  assert.deepEqual(source, original)
})

test('vários vídeos mantêm a ordem e excluem somente os ausentes ou inválidos', () => {
  const configured = getConfiguredVideos([
    video('first', 'aBcDeFgH_12'),
    video('empty', null),
    video('long', 'ABCDEFGHIJKL'),
    video('bad-character', 'ABCDEFGHIJ!'),
    video('second', '0123456789-'),
  ])
  assert.deepEqual(configured.map((item) => item.id), ['first', 'second'])
})
