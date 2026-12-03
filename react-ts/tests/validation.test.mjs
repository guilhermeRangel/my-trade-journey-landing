import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizePhone, sanitizeName, sanitizePhone, validateLead } from '../src/features/lead-capture/validation.ts'
import { captureAttribution } from '../src/lib/attribution.ts'
import { createLeadPayload } from '../src/features/lead-capture/service.ts'

const valid = { name: 'João da Conceição', phone: '11999998888', email: 'joao@example.com', consent: true }

test('todos os campos e o consentimento são obrigatórios', () => {
  const errors = validateLead({ name: ' ', phone: '', email: '', consent: false })
  assert.deepEqual(Object.keys(errors), ['name', 'phone', 'email', 'consent'])
  assert.deepEqual(validateLead(valid), {})
})

test('nome aceita acentos e espaços, mas rejeita números, pontuação e nomes vazios', () => {
  assert.equal(sanitizeName('João 123! da Conceição'), 'João  da Conceição')
  assert.equal(sanitizeName('Jose\u0301'), 'José')
  for (const name of ['1', 'João2', '<script>', 'A', 'x'.repeat(81)]) {
    assert.ok(validateLead({ ...valid, name }).name, name)
  }
})

test('telefone aceita formatos brasileiros com DDD, fixo, celular e código de país', () => {
  const cases = [
    ['(11) 99999-8888', '+5511999998888'],
    ['+55 (21) 99876-5432', '+5521998765432'],
    ['11 3333-4444', '+551133334444'],
    ['55 (11) 3333-4444', '+551133334444'],
    ['55999998888', '+5555999998888'],
  ]
  for (const [phone, normalized] of cases) {
    assert.equal(validateLead({ ...valid, phone }).phone, undefined, phone)
    assert.equal(normalizePhone(phone), normalized)
  }
  assert.equal(sanitizePhone('+55 (11) 99999-8888 abc'), '5511999998888')
})

test('telefone rejeita falta de DDD, comprimento errado e formato inválido', () => {
  const tooLong = '551199999888888'
  assert.equal(sanitizePhone(tooLong), tooLong)
  assert.ok(validateLead({ ...valid, phone: sanitizePhone(tooLong) }).phone)
  for (const phone of ['999998888', '01999998888', '11899998888', '1111111111', '+1 212 555 0123', '11999998888abc', '551199999888888']) {
    assert.ok(validateLead({ ...valid, phone }).phone, phone)
  }
})

test('e-mail aceita formatos comuns e rejeita endereços malformados', () => {
  for (const email of ['aluno+video@example.com.br', 'JOAO@EXAMPLE.COM', '  a.b@example.com  ']) {
    assert.equal(validateLead({ ...valid, email }).email, undefined, email)
  }
  for (const email of ['a@', '@example.com', 'a b@example.com', 'a@@example.com', 'a@example', 'a..b@example.com', '.a@example.com', 'a@-example.com', 'a@ex_ample.com', 'x'.repeat(65) + '@example.com']) {
    assert.ok(validateLead({ ...valid, email }).email, email)
  }
})

test('e-mail respeita os limites de cada trecho do domínio e da extensão', () => {
  const validEmails = [
    `aluno@${'a'.repeat(63)}.com`,
    `aluno@example.${'a'.repeat(63)}`,
    'aluno@example.br',
  ]
  const invalidEmails = [
    `aluno@${'a'.repeat(64)}.com`,
    `aluno@example.${'a'.repeat(64)}`,
    'aluno@example.b',
    'aluno@example.12',
    'aluno@example..com',
    'aluno@example-.com',
  ]
  for (const email of validEmails) assert.equal(validateLead({ ...valid, email }).email, undefined, email)
  for (const email of invalidEmails) assert.ok(validateLead({ ...valid, email }).email, email)
})

test('origem captura somente UTMs permitidas e rejeita valores não confiáveis', () => {
  assert.deepEqual(captureAttribution('?utm_source=youtube&utm_medium=video&utm_campaign=mentoria&utm_content=video-01&email=x@example.com'), {
    utm_source: 'youtube', utm_medium: 'video', utm_campaign: 'mentoria', utm_content: 'video-01',
  })
  for (const value of ['<script>alert(1)</script>', '=HYPERLINK("x")', '+SUM(1)', '@example', 'x\nheader', 'a'.repeat(101)]) {
    assert.equal(captureAttribution(`?utm_content=${encodeURIComponent(value)}`).utm_content, null)
  }
  assert.equal(captureAttribution('?utm_source=youtube&utm_source=second').utm_source, 'youtube')
  assert.equal(captureAttribution('?utm_source=%E0%A4%A').utm_source, null)
  assert.equal(captureAttribution('').utm_campaign, null)
})

test('payload usa e-mail como referência normalizada e registra consentimento, origem e data ISO', () => {
  const before = Date.now()
  const payload = createLeadPayload({ ...valid, name: '  João   Silva ', email: ' JOAO@EXAMPLE.COM ' }, captureAttribution('?utm_source=youtube'))
  assert.equal(payload.name, 'João Silva')
  assert.equal(payload.email, 'joao@example.com')
  assert.equal(payload.phone, '+5511999998888')
  assert.equal(payload.consent, true)
  assert.equal(payload.consentVersion, 'contact-v2')
  assert.match(payload.consentText, /Aceito receber contato/)
  assert.equal(payload.utm_source, 'youtube')
  assert.ok(Date.parse(payload.registeredAt) >= before)
  assert.equal(new Date(payload.registeredAt).toISOString(), payload.registeredAt)
  assert.throws(() => createLeadPayload({ ...valid, consent: false }, captureAttribution('')))
})
