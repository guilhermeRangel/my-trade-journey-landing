import type { LeadField, LeadFormErrors, LeadFormValues } from './types.ts'

export const leadFields = ['name', 'phone', 'email', 'consent'] as const

export function sanitizeName(value: string): string {
  return value.normalize('NFC').replace(/[^\p{L}\p{M} ]/gu, '').slice(0, 80)
}

export function sanitizePhone(value: string): string {
  // Não trunca: um número longo deve gerar erro, nunca virar outro telefone.
  return value.replace(/\D/g, '')
}

function nationalPhone(value: string): string {
  const digits = value.replace(/\D/g, '')
  return (digits.length === 12 || digits.length === 13) && digits.startsWith('55')
    ? digits.slice(2)
    : digits
}

export function normalizePhone(value: string): string {
  return `+55${nationalPhone(value)}`
}

function isValidPhone(value: string): boolean {
  // Aceita telefone fixo ou celular brasileiro, com DDD e +55 opcional.
  if (!/^[\d\s()+.-]+$/.test(value)) return false
  const phone = nationalPhone(value)
  return /^[1-9]{2}(?:[2-5]\d{7}|9\d{8})$/.test(phone)
}

function isValidEmail(value: string): boolean {
  if (value.length > 254) return false
  const parts = value.split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts
  if (!local || !domain || local.length > 64) return false
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  const labels = domain.split('.')
  return labels.length >= 2 && labels.every((label) =>
    /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label),
  ) && /^[a-zA-Z]{2,63}$/.test(labels.at(-1) ?? '')
}

export function validateField(field: LeadField, values: LeadFormValues): string | undefined {
  switch (field) {
    case 'name': {
      const name = values.name.trim().normalize('NFC')
      if (!name) return 'Informe seu nome.'
      if (!/^[\p{L}\p{M} ]+$/u.test(name)) return 'Use somente letras e espaços no nome.'
      if (name.replace(/[^\p{L}]/gu, '').length < 2 || name.length > 80) {
        return 'Use entre 2 e 80 caracteres no nome.'
      }
      return undefined
    }
    case 'phone':
      if (!values.phone.trim()) return 'Informe seu telefone com DDD.'
      return isValidPhone(values.phone) ? undefined : 'Confira o DDD e o número. Exemplo: 11 99999 9999.'
    case 'email':
      if (!values.email.trim()) return 'Informe seu e-mail.'
      return isValidEmail(values.email.trim()) ? undefined : 'Use um e-mail válido, como voce@exemplo.com.'
    case 'consent':
      return values.consent ? undefined : 'Marque o aceite para autorizar esse contato.'
  }
}

export function validateLead(values: LeadFormValues): LeadFormErrors {
  const errors: LeadFormErrors = {}
  for (const field of leadFields) {
    const error = validateField(field, values)
    if (error) errors[field] = error
  }
  return errors
}
