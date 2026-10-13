import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLeadPayload, getSubmissionConfiguration, submitLead } from '../src/features/lead-capture/service.ts'
import { captureAttribution } from '../src/lib/attribution.ts'
import { setMetricsAdapter, trackEvent } from '../src/lib/metrics.ts'

const payload = createLeadPayload({ name: 'Pessoa Teste', email: 'teste@example.com', phone: '11999998888', consent: true }, captureAttribution('?utm_content=video-01'))
const live = getSubmissionConfiguration('https://formspree.io/f/test-only')

test('sem endpoint usa demonstração; endpoint inválido nunca vira demonstração silenciosa', () => {
  assert.deepEqual(getSubmissionConfiguration(), { mode: 'demo' })
  assert.deepEqual(getSubmissionConfiguration('  '), { mode: 'demo' })
  assert.equal(live.mode, 'live')
  for (const endpoint of ['not-a-url', 'http://example.com', 'javascript:alert(1)', 'https://user:secret@example.com', 'https://example.com/#secret']) {
    assert.equal(getSubmissionConfiguration(endpoint).mode, 'invalid', endpoint)
  }
})

test('demonstração não faz requisição e não retorna confirmação real', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', () => { throw new Error('Não pode fazer rede') })
  assert.deepEqual(await submitLead(payload, { mode: 'demo' }), { status: 'demo' })
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('envio real faz POST JSON com origem e sem cookies nem URL de referência', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 200 }))
  assert.deepEqual(await submitLead(payload, live), { status: 'confirmed' })
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, live.endpoint)
  assert.equal(options.method, 'POST')
  assert.equal(options.headers.Accept, 'application/json')
  assert.equal(options.headers['Content-Type'], 'application/json')
  assert.equal(options.credentials, 'omit')
  assert.equal(options.referrerPolicy, 'no-referrer')
  assert.equal(options.redirect, 'error')
  assert.deepEqual(JSON.parse(options.body), payload)
  assert.equal(options.signal.aborted, false)
})

test('rejeita HTTP de falha sem ecoar conteúdo externo e preserva o payload', async (t) => {
  const original = structuredClone(payload)
  t.mock.method(globalThis, 'fetch', async () => new Response('<script>untrusted</script>', { status: 500 }))
  await assert.rejects(submitLead(payload, live), /serviço não confirmou/)
  assert.deepEqual(payload, original)
})

test('limite de envios recebe erro específico', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 429 }))
  await assert.rejects(submitLead(payload, live), /Muitas tentativas/)
})

test('falha de rede não é contabilizada como confirmação', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  await assert.rejects(submitLead(payload, live), /Não foi possível confirmar/)
})

test('timeout cancela a espera sem afirmar que o envio não aconteceu', async (t) => {
  const realSetTimeout = globalThis.setTimeout
  t.mock.method(globalThis, 'setTimeout', (callback) => realSetTimeout(callback, 5))
  t.mock.method(globalThis, 'fetch', (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
  }))
  await assert.rejects(submitLead(payload, live), /serviço demorou.*Não foi possível confirmar/)
})

test('configuração inválida bloqueia qualquer chamada de rede', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', () => { throw new Error('Não pode fazer rede') })
  await assert.rejects(submitLead(payload, { mode: 'invalid' }))
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('métricas só encaminham nome do evento, modo e horário', () => {
  const received = []
  setMetricsAdapter((event) => { received.push(event) })
  trackEvent({ name: 'lead_submit_attempt', mode: 'demo', occurredAt: '2026-10-13T12:00:00.000Z', email: payload.email, nameFromForm: payload.name, phone: payload.phone, utm_content: 'untrusted', url: 'https://example.com' })
  assert.deepEqual(received, [{ name: 'lead_submit_attempt', mode: 'demo', occurredAt: '2026-10-13T12:00:00.000Z' }])
  setMetricsAdapter(undefined)
})

test('erros síncronos e assíncronos nas métricas não interrompem o formulário', async () => {
  const event = { name: 'page_view', mode: 'demo', occurredAt: new Date().toISOString() }
  setMetricsAdapter(() => { throw new Error('Adapter indisponível') })
  assert.doesNotThrow(() => trackEvent(event))
  setMetricsAdapter(async () => { throw new Error('Adapter indisponível') })
  trackEvent(event)
  await new Promise((resolve) => setImmediate(resolve))
  setMetricsAdapter(undefined)
})
