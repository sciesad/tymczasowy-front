import { getApiBaseUrl } from '#/shared/api/base-url'

import type {
  ProviderSearchQuery,
  ProviderSearchResponse,
} from '../model/provider-search.types'

const apiBaseUrl = getApiBaseUrl()

type BackendProviderSearchResponse = Omit<
  ProviderSearchResponse,
  'filters' | 'items'
> & {
  filters: Omit<ProviderSearchResponse['filters'], 'owners'> & {
    owners: Array<
      Omit<ProviderSearchResponse['filters']['owners'][number], 'id'> & {
        id: number | string
      }
    >
  }
  items: Array<
    Omit<ProviderSearchResponse['items'][number], 'owner' | 'services'> & {
      owner: Omit<ProviderSearchResponse['items'][number]['owner'], 'id'> & {
        id: number | string
      }
      services: Array<
        Omit<
          ProviderSearchResponse['items'][number]['services'][number],
          'id'
        > & { id: number | string }
      >
    }
  >
}

function cleanParams(query: ProviderSearchQuery) {
  const params = new URLSearchParams()

  Object.entries(query).forEach(([key, value]) => {
    if (String(value).length > 0) {
      params.set(key, String(value))
    }
  })

  return params
}

function normalizeProviderSearchResponse(
  response: BackendProviderSearchResponse,
): ProviderSearchResponse {
  return {
    ...response,
    filters: {
      ...response.filters,
      owners: response.filters.owners.map((owner) => ({
        ...owner,
        id: String(owner.id),
      })),
    },
    items: response.items.map((item) => ({
      ...item,
      owner: {
        ...item.owner,
        id: String(item.owner.id),
      },
      services: item.services.map((service) => ({
        ...service,
        id: String(service.id),
      })),
    })),
  }
}

export async function searchProviders(query: ProviderSearchQuery) {
  const url = new URL('/providers', apiBaseUrl)
  url.search = cleanParams(query).toString()

  const response = await fetch(url)

  const data = (await response.json()) as
    | BackendProviderSearchResponse
    | { message: string }
  if (!response.ok) {
    throw data
  }

  return normalizeProviderSearchResponse(data as BackendProviderSearchResponse)
}
