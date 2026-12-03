export const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const
export type LeadAttribution = Record<(typeof utmKeys)[number], string | null>

const MAX_UTM_VALUE_LENGTH = 100

export function captureAttribution(search: string): LeadAttribution {
  const params = new URLSearchParams(search)
  const attribution: LeadAttribution = {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
  }

  for (const key of utmKeys) {
    const value = params.get(key)?.trim()
    // Dados externos: somente identificadores simples, com tamanho limitado.
    // Não renderizamos HTML, executamos URLs nem persistimos esses valores.
    if (value && value.length <= MAX_UTM_VALUE_LENGTH && /^[a-zA-Z0-9][a-zA-Z0-9._~-]*$/.test(value)) {
      attribution[key] = value
    }
  }
  return attribution
}
