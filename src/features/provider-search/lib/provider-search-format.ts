import type { OpinionSummary } from '../model/provider-search.types'

export { formatDuration, formatPrice } from '#/entities/service'

export function formatOpinionSummary(summary: OpinionSummary) {
  if (!summary.count || summary.average_rate === null) {
    return 'Brak opinii'
  }

  return `${summary.average_rate.toFixed(1).replace('.', ',')} (${summary.count} opinie)`
}

export function initials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}
