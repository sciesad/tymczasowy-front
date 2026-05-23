import type { ProviderSearchQuery, ProviderSearchResponse } from '../model/provider-search.types'

function cleanParams(query: ProviderSearchQuery) {
  const params = new URLSearchParams()

  Object.entries(query).forEach(([key, value]) => {
    if (String(value).length > 0) {
      params.set(key, String(value))
    }
  })

  return params
}

export async function searchProviders(query: ProviderSearchQuery) {
  if (typeof window !== 'undefined') {
    const { ensureMockWorker } = await import('#/shared/api/mock/browser')
    await ensureMockWorker()
  }

  const response = await fetch(`/providers?${cleanParams(query).toString()}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const data = (await response.json()) as ProviderSearchResponse | { message: string }
  if (!response.ok) {
    throw data
  }

  return data as ProviderSearchResponse
}
