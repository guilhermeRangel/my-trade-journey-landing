type MetricsMode = 'demo' | 'live' | 'invalid'

export type MetricEvent =
  | { name: 'page_view' | 'lead_submit_attempt'; mode: MetricsMode; occurredAt: string }
  | { name: 'lead_submit_confirmed'; mode: 'live'; occurredAt: string }

type MetricsAdapter = (event: MetricEvent) => void | Promise<void>
let adapter: MetricsAdapter | undefined

// Ponto de integração futuro. Sem adapter, nenhum evento sai do navegador.
export function setMetricsAdapter(nextAdapter: MetricsAdapter | undefined): void {
  adapter = nextAdapter
}

export function trackEvent(event: MetricEvent): void {
  // Reconstrói a lista permitida: nunca encaminhar formulário, URL ou UTMs.
  const safeEvent: MetricEvent = event.name === 'lead_submit_confirmed'
    ? { name: event.name, mode: 'live', occurredAt: event.occurredAt }
    : { name: event.name, mode: event.mode, occurredAt: event.occurredAt }
  try {
    void Promise.resolve(adapter?.(safeEvent)).catch(() => undefined)
  } catch {
    // Uma integração de métricas não pode interromper o formulário.
  }
}
