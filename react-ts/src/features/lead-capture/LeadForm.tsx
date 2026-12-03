import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { captureAttribution } from '../../lib/attribution.ts'
import { trackEvent } from '../../lib/metrics.ts'
import { consentContent, formContent as copy } from './content.ts'
import { LEAD_FIELD_LIMITS } from './constraints.ts'
import { createLeadPayload, submitLead } from './service.ts'
import type { LeadField, LeadFormErrors, LeadFormValues, SubmissionConfiguration } from './types.ts'
import { leadFields, sanitizeName, sanitizePhone, validateField, validateLead } from './validation.ts'
import './lead-capture.css'

interface LeadFormProps {
  configuration: SubmissionConfiguration
  onShowConsent: () => void
}

const initialValues: LeadFormValues = { name: '', phone: '', email: '', consent: false }
type FormStatus = 'idle' | 'submitting' | 'demo' | 'confirmed' | 'error'

export function LeadForm({ configuration, onShowConsent }: LeadFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<LeadFormErrors>({})
  const [status, setStatus] = useState<FormStatus>('idle')
  const [message, setMessage] = useState('')
  const [attribution] = useState(() => captureAttribution(window.location.search))
  const formRef = useRef<HTMLFormElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const isSubmitting = status === 'submitting'
  const isComplete = status === 'demo' || status === 'confirmed'
  const isDemo = configuration.mode === 'demo'

  useEffect(() => {
    if (status === 'demo' || status === 'confirmed' || status === 'error') resultRef.current?.focus()
  }, [status])

  function updateField<K extends LeadField>(field: K, value: LeadFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setMessage('')
    if (status === 'error') setStatus('idle')
  }

  function handleBlur(field: LeadField) {
    setErrors((current) => ({ ...current, [field]: validateField(field, values) }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || isComplete || configuration.mode === 'invalid') return

    trackEvent({ name: 'lead_submit_attempt', mode: configuration.mode, occurredAt: new Date().toISOString() })
    const nextErrors = validateLead(values)
    setErrors(nextErrors)
    const firstInvalidField = leadFields.find((field) => nextErrors[field])
    if (firstInvalidField) {
      setMessage(copy.validationSummary)
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstInvalidField}"]`)?.focus()
      return
    }

    // O ref bloqueia inclusive dois submits antes do próximo render do React.
    inFlight.current = true
    setStatus('submitting')
    setMessage('')
    try {
      const result = await submitLead(createLeadPayload(values, attribution), configuration)
      setStatus(result.status)
      if (result.status === 'confirmed') {
        trackEvent({ name: 'lead_submit_confirmed', mode: 'live', occurredAt: new Date().toISOString() })
        setValues(initialValues)
      }
    } catch (error: unknown) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Não foi possível confirmar o envio. Tente novamente.')
    } finally {
      inFlight.current = false
    }
  }

  function resetDemo() {
    setStatus('idle')
    setErrors({})
    setMessage('')
    // Mantém os dados de teste para facilitar uma nova tentativa.
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus())
  }

  return (
    <section className="form-card" id="contato" tabIndex={-1} aria-labelledby="form-title">
      <div className="form-card-header">
        <p className="eyebrow"><span className="small-line" />{copy.eyebrow}</p>
        <h2 id="form-title">{copy.title}</h2>
        <p className="form-description">{copy.description}</p>
      </div>

      {isDemo && <aside className="demo-notice" aria-label={copy.demoTitle}>
        <span className="notice-dot" aria-hidden="true" />
        <div><strong>{copy.demoTitle}</strong><p>{copy.demoDescription}</p></div>
      </aside>}

      {configuration.mode === 'invalid' && <p className="form-alert" role="alert">{copy.configurationError}</p>}

      <div role="status" aria-live="polite" aria-atomic="true">
        {isSubmitting && <p className="sr-only">{copy.submitting}</p>}
        {isComplete && <div className="success-panel" ref={resultRef} tabIndex={-1}>
          <span className="success-symbol" aria-hidden="true">✓</span>
          <h3>{status === 'demo' ? copy.demoSuccessTitle : copy.confirmedTitle}</h3>
          <p>{status === 'demo' ? copy.demoSuccessDescription : copy.confirmedDescription}</p>
          {status === 'demo'
            ? <button className="submit-button" type="button" onClick={resetDemo}>{copy.reset}<span aria-hidden="true">↗</span></button>
            : <p className="success-note">{copy.successNote}</p>}
        </div>}
      </div>

      {!isComplete && <form ref={formRef} onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <p className="required-note">{copy.required}</p>
        <fieldset disabled={isSubmitting || configuration.mode === 'invalid'}>
          <legend className="sr-only">Dados para contato e consentimento</legend>
          <div className="field">
            <label htmlFor="lead-name">{copy.name.label}</label>
            <input id="lead-name" name="name" type="text" autoComplete="name" required maxLength={LEAD_FIELD_LIMITS.nameMaxLength}
              value={values.name} placeholder={copy.name.placeholder}
              onChange={(event) => updateField('name', sanitizeName(event.target.value))}
              onBlur={() => handleBlur('name')} aria-invalid={Boolean(errors.name)}
              aria-describedby={`name-hint${errors.name ? ' name-error' : ''}`} />
            <p className="field-hint" id="name-hint">{copy.name.hint}</p>
            {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor="lead-phone">{copy.phone.label}</label>
            <input id="lead-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" required maxLength={LEAD_FIELD_LIMITS.phoneInputMaxLength}
              value={values.phone} placeholder={copy.phone.placeholder}
              onChange={(event) => updateField('phone', sanitizePhone(event.target.value))}
              onBlur={() => handleBlur('phone')} aria-invalid={Boolean(errors.phone)}
              aria-describedby={`phone-hint${errors.phone ? ' phone-error' : ''}`} />
            <p className="field-hint" id="phone-hint">{copy.phone.hint}</p>
            {errors.phone && <p className="field-error" id="phone-error">{errors.phone}</p>}
          </div>

          <div className="field">
            <label htmlFor="lead-email">{copy.email.label}</label>
            <input id="lead-email" name="email" type="email" inputMode="email" autoComplete="email" required
              autoCapitalize="none" spellCheck={false} maxLength={LEAD_FIELD_LIMITS.emailMaxLength}
              value={values.email} placeholder={copy.email.placeholder}
              onChange={(event) => updateField('email', event.target.value)}
              onBlur={() => handleBlur('email')} aria-invalid={Boolean(errors.email)}
              aria-describedby={`email-hint${errors.email ? ' email-error' : ''}`} />
            <p className="field-hint" id="email-hint">{copy.email.hint}</p>
            {errors.email && <p className="field-error" id="email-error">{errors.email}</p>}
          </div>

          <div className="consent-field">
            <div className="consent-row">
              <input id="lead-consent" name="consent" type="checkbox" required checked={values.consent}
                onChange={(event) => updateField('consent', event.target.checked)}
                aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? 'consent-error' : undefined} />
              <label htmlFor="lead-consent">{consentContent.label}</label>
            </div>
            <a className="consent-link" href="#privacy" onClick={onShowConsent}>{consentContent.link}</a>
            {errors.consent && <p className="field-error" id="consent-error">{errors.consent}</p>}
          </div>

          <div className="form-feedback" role="alert" aria-atomic="true">
            {message && <div ref={status === 'error' ? resultRef : undefined} tabIndex={-1} className="form-alert">{message}</div>}
          </div>

          <button className="submit-button" type="submit" disabled={isSubmitting || configuration.mode === 'invalid'}>
            {isSubmitting ? copy.submitting : status === 'error' ? copy.retry : isDemo ? copy.demoSubmit : copy.submit}
            {isSubmitting ? <span className="spinner" aria-hidden="true" /> : <span aria-hidden="true">↗</span>}
          </button>
        </fieldset>
        <p className="privacy-note"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 7V4.5a3.5 3.5 0 0 1 7 0V7M3 7h10v7H3z" stroke="currentColor" strokeWidth="1.2" /></svg>{copy.privacy}</p>
      </form>}
    </section>
  )
}
