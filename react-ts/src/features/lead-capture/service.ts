import type { LeadAttribution } from '../../lib/attribution.ts'
import { consentContent } from './content.ts'
import type { LeadFormValues, LeadPayload, SubmissionConfiguration, SubmissionResult } from './types.ts'
import { normalizePhone, validateLead } from './validation.ts'

export function getSubmissionConfiguration(endpoint?: string): SubmissionConfiguration {
  if (!endpoint?.trim()) return { mode: 'demo' }
  try {
    const url = new URL(endpoint.trim())
    if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
      return { mode: 'invalid' }
    }
    return { mode: 'live', endpoint: url.href }
  } catch {
    return { mode: 'invalid' }
  }
}

export function createLeadPayload(values: LeadFormValues, attribution: LeadAttribution): LeadPayload {
  if (Object.keys(validateLead(values)).length) {
    throw new Error('Confira os campos antes de enviar.')
  }
  return {
    name: values.name.trim().normalize('NFC').replace(/ +/g, ' '),
    phone: normalizePhone(values.phone),
    email: values.email.trim().toLowerCase(),
    consent: true,
    consentVersion: consentContent.version,
    consentText: consentContent.label,
    registeredAt: new Date().toISOString(),
    ...attribution,
  }
}

export async function submitLead(payload: LeadPayload, configuration: SubmissionConfiguration): Promise<SubmissionResult> {
  if (configuration.mode === 'invalid') throw new Error('O envio está indisponível. Tente mais tarde.')
  if (configuration.mode === 'demo') {
    // Simula apenas a espera da interface. Não chama fetch nem armazena dados.
    await new Promise<void>((resolve) => setTimeout(resolve, 650))
    return { status: 'demo' }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)
  let response: Response
  try {
    response = await fetch(configuration.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    })
  } catch {
    throw new Error(controller.signal.aborted
      ? 'O serviço demorou para responder. Não foi possível confirmar o envio. Seus dados continuam aqui.'
      : 'Não foi possível confirmar o envio. Verifique sua conexão e tente novamente. Seus dados continuam aqui.')
  } finally {
    clearTimeout(timeout)
  }

  if (!response.ok) {
    throw new Error(response.status === 429
      ? 'Muitas tentativas em pouco tempo. Aguarde um momento e tente novamente.'
      : 'O serviço não confirmou o recebimento. Tente novamente em instantes; seus dados continuam aqui.')
  }
  // Um 2xx confirma o recebimento pelo endpoint, não a entrega na caixa de e-mail.
  return { status: 'confirmed' }
}
