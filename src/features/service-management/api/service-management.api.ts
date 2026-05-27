import { getApiBaseUrl } from '#/shared/api/base-url'
import { authSessionStorageKey, sessionHeader } from '#/shared/api/session'

import type {
  ServiceError,
  ServiceItem,
  ServicePayload,
} from '../model/service-management.types'

const apiBaseUrl = getApiBaseUrl()

type BackendServiceItem = Omit<
  ServiceItem,
  'future_reservations_count' | 'id' | 'user_id'
> & {
  future_reservations_count: number
  id: number | string
  user_id: number | string
}

type ServicesResponse = {
  services: BackendServiceItem[]
}

type ServiceResponse = {
  service: BackendServiceItem
}

function getSessionId() {
  if (typeof localStorage === 'undefined') {
    return null
  }

  return localStorage.getItem(authSessionStorageKey)
}

async function requestJson<TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> {
  const url = new URL(path, apiBaseUrl)

  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(getSessionId()
        ? { [sessionHeader]: getSessionId() as string }
        : {}),
      ...init?.headers,
    },
  })

  const data = (await response.json()) as TResponse | ServiceError
  if (!response.ok) {
    throw normalizeServiceError(data, response.status)
  }

  return data as TResponse
}

function normalizeServiceError(error: unknown, status: number): ServiceError {
  if (error && typeof error === 'object') {
    if ('fieldErrors' in error || 'message' in error) {
      return error as ServiceError
    }
  }

  if (status === 401) {
    return { message: 'Zaloguj się ponownie, aby zarządzać usługami.' }
  }

  if (status === 403) {
    return { message: 'Panel usług jest dostępny tylko dla właściciela.' }
  }

  if (status === 409) {
    return { message: 'Nie można usunąć usługi z przyszłymi rezerwacjami.' }
  }

  if (error && typeof error === 'object') {
    if ('detail' in error && typeof error.detail === 'string') {
      return { message: error.detail }
    }

    if ('title' in error && typeof error.title === 'string') {
      return { message: error.title }
    }
  }

  return { message: 'Nie udało się wykonać operacji.' }
}

function normalizeService(service: BackendServiceItem): ServiceItem {
  return {
    ...service,
    id: String(service.id),
    user_id: String(service.user_id),
  }
}

export async function getOwnerServices() {
  const result = await requestJson<ServicesResponse>('/services?mine=true')
  return result.services.map(normalizeService)
}

export async function createService(payload: ServicePayload) {
  const result = await requestJson<ServiceResponse>('/services', {
    body: JSON.stringify(payload),
    method: 'POST',
  })

  return normalizeService(result.service)
}

export async function updateService(
  serviceId: string,
  payload: ServicePayload,
) {
  const result = await requestJson<ServiceResponse>(`/services/${serviceId}`, {
    body: JSON.stringify(payload),
    method: 'PATCH',
  })

  return normalizeService(result.service)
}

export async function deleteService(serviceId: string) {
  await requestJson<{ ok: true }>(`/services/${serviceId}`, {
    method: 'DELETE',
  })
}
