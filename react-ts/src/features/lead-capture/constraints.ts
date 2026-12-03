// Compartilhados entre os inputs e a validação para evitar limites divergentes.
export const LEAD_FIELD_LIMITS = {
  nameMinLength: 2,
  nameMaxLength: 80,
  // Espaço para colar formatos de telefone sem cortar um número válido.
  phoneInputMaxLength: 40,
  emailMaxLength: 254,
  emailLocalPartMaxLength: 64,
  emailDomainLabelMaxLength: 63,
  emailTopLevelDomainMinLength: 2,
} as const
