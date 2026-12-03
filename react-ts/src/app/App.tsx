import { useEffect, useRef, useState } from 'react'
import { LeadForm } from '../features/lead-capture/LeadForm.tsx'
import { consentContent } from '../features/lead-capture/content.ts'
import { getSubmissionConfiguration } from '../features/lead-capture/service.ts'
import { PresentationSection } from '../features/video-gallery/PresentationSection.tsx'
import { trackEvent } from '../lib/metrics.ts'
import { TopicCollection } from './TopicCollection.tsx'
import { pageContent as copy } from './content.ts'

const submissionConfiguration = getSubmissionConfiguration(import.meta.env.VITE_LEAD_FORM_ENDPOINT)

export default function App() {
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const visitRecorded = useRef(false)

  useEffect(() => {
    // Evita duplicar a visita pelo replay de efeitos do StrictMode em desenvolvimento.
    if (visitRecorded.current) return
    visitRecorded.current = true
    trackEvent({ name: 'page_view', mode: submissionConfiguration.mode, occurredAt: new Date().toISOString() })
  }, [])

  return (
    <>
      <a className="skip-link" href="#contato">Pular para o formulário</a>
      <header className="site-header container">
        <a className="brand" href="#inicio" aria-label={`${copy.brand} — início`}>
          <img src="/mark.svg" width="42" height="42" alt="" />
          <span><strong>{copy.brand}<span className="brand-period">.</span></strong><small>{copy.brandCaption}</small></span>
        </a>
        <nav aria-label="Navegação principal">
          <a className="topics-nav" href="#temas">{copy.navigation.topics}</a>
          <a className="contact-nav" href="#contato">{copy.navigation.contact}<span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <main className="container" id="inicio">
        <div className="landing-grid">
          <section className="hero-copy" aria-labelledby="hero-title">
            <p className="eyebrow hero-eyebrow"><span className="play-symbol" aria-hidden="true">▷</span>{copy.hero.eyebrow}</p>
            <h1 id="hero-title">{copy.hero.title} <span>{copy.hero.highlight}</span></h1>
            <p className="hero-description">{copy.hero.description}</p>
            <p className="hero-invitation">{copy.hero.invitation}</p>
          </section>

          <LeadForm configuration={submissionConfiguration} onShowConsent={() => setPrivacyOpen(true)} />
          <TopicCollection />
        </div>

        <PresentationSection />

        <section className="next-steps" aria-labelledby="next-steps-title">
          <div className="steps-heading"><p className="eyebrow">{copy.nextSteps.eyebrow}</p><h2 id="next-steps-title">{copy.nextSteps.title}</h2></div>
          <ol className="steps-list">
            {copy.nextSteps.items.map((item, index) => <li key={item.title}>
              <span className="step-number" aria-hidden="true">0{index + 1}</span>
              <div><h3>{item.title}</h3><p>{item.description}</p></div>
            </li>)}
          </ol>
        </section>

        <details className="privacy-details" id="privacy" tabIndex={-1} open={privacyOpen} onToggle={(event) => setPrivacyOpen(event.currentTarget.open)}>
          <summary>{consentContent.title}<span aria-hidden="true">+</span></summary>
          <div className="privacy-description"><p>{consentContent.description}</p><p>{consentContent.handling}</p>{submissionConfiguration.mode === 'demo' && <p>{consentContent.demo}</p>}</div>
        </details>
      </main>

      <footer className="site-footer container">
        <div>
          <span className="footer-brand">{copy.brand}<span className="brand-period">.</span></span>
          <p>{copy.footer.line}</p>
          <p>{copy.footer.copyright}</p>
          <p>{copy.footer.developmentCredit}</p>
        </div>
        <div className="footer-meta"><a href="#privacy" onClick={() => setPrivacyOpen(true)}>{copy.footer.contactLink}</a><p>{copy.footer.note}</p></div>
      </footer>
    </>
  )
}
