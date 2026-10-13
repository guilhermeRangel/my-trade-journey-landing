import type { LeadAttribution } from '../../lib/attribution.ts'

export interface LeadFormValues {
  name: string
  phone: string
  email: string
  consent: boolean
}

export type LeadField = keyof LeadFormValues
export type LeadFormErrors = Partial<Record<LeadField, string>>

export interface LeadPayload extends LeadAttribution {
  name: string
  phone: string
  email: string
  consent: true
  consentVersion: string
  consentText: string
  registeredAt: string
}

export type SubmissionConfiguration =
  | { mode: 'demo' }
  | { mode: 'live'; endpoint: string }
  | { mode: 'invalid' }

export type SubmissionResult = { status: 'demo' } | { status: 'confirmed' }
