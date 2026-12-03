import type { LeadField, LeadFormErrors, LeadFormValues } from './types.ts'
import { LEAD_FIELD_LIMITS } from './constraints.ts'

const BRAZIL_COUNTRY_CODE = '55'
const NATIONAL_LANDLINE_LENGTH = 10
const NATIONAL_MOBILE_LENGTH = 11

export const leadFields = ['name', 'phone', 'email', 'consent'] as const

export function sanitizeName(value: string): string {
  return value.normalize('NFC').replace(/[^\p{L}\p{M} ]/gu, '').slice(0, LEAD_FIELD_LIMITS.nameMaxLength)
}

export function sanitizePhone(value: string): string {
  // Não trunca: um número longo deve gerar erro, nunca virar outro telefone.
  return value.replace(/\D/g, '')
}

function getNationalPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '')
  const nationalLength = digits.length - BRAZIL_COUNTRY_CODE.length
  const includesCountryCode = digits.startsWith(BRAZIL_COUNTRY_CODE)
    && (nationalLength === NATIONAL_LANDLINE_LENGTH || nationalLength === NATIONAL_MOBILE_LENGTH)
  return includesCountryCode
    ? digits.slice(BRAZIL_COUNTRY_CODE.length)
    : digits
}

export function normalizePhone(value: string): string {
  return `+${BRAZIL_COUNTRY_CODE}${getNationalPhoneNumber(value)}`
}

function isValidPhone(value: string): boolean {
  // DDD de 2 dígitos + fixo de 8 dígitos ou celular de 9 dígitos; +55 opcional.
  if (!/^[\d\s()+.-]+$/.test(value)) return false
  const phone = getNationalPhoneNumber(value)
  return /^[1-9]{2}(?:[2-5]\d{7}|9\d{8})$/.test(phone)
}

function isValidEmail(value: string): boolean {
  if (value.length > LEAD_FIELD_LIMITS.emailMaxLength) return false
  const parts = value.split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts
  if (!local || !domain || local.length > LEAD_FIELD_LIMITS.emailLocalPartMaxLength) return false
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  const labels = domain.split('.')
  const topLevelDomain = labels.at(-1) ?? ''
  // Pelo menos um nome e uma extensão; cada trecho do domínio tem seu limite.
  return labels.length >= 2 && labels.every((label) =>
    label.length <= LEAD_FIELD_LIMITS.emailDomainLabelMaxLength
      && /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(label),
  ) && topLevelDomain.length >= LEAD_FIELD_LIMITS.emailTopLevelDomainMinLength
    && /^[a-zA-Z]+$/.test(topLevelDomain)
}

export function validateField(field: LeadField, values: LeadFormValues): string | undefined {
  switch (field) {
    case 'name': {
      const name = values.name.trim().normalize('NFC')
      if (!name) return 'Informe seu nome.'
      if (!/^[\p{L}\p{M} ]+$/u.test(name)) return 'Use somente letras e espaços no nome.'
      if (name.replace(/[^\p{L}]/gu, '').length < LEAD_FIELD_LIMITS.nameMinLength || name.length > LEAD_FIELD_LIMITS.nameMaxLength) {
        return `Use entre ${LEAD_FIELD_LIMITS.nameMinLength} e ${LEAD_FIELD_LIMITS.nameMaxLength} caracteres no nome.`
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
