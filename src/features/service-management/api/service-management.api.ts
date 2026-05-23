import { mockAuthSessionStorageKey, mockSessionHeader } from '#/shared/api/mock/constants'

import type { ServiceError, ServiceItem, ServicePayload } from '../model/service-management.types'

type ServicesResponse = {
  services: ServiceItem[]
}

type ServiceResponse = {
  service: ServiceItem
}

function getSessionId() {
  if (typeof localStorage === 'undefined') {
    return null
  }

  return localStorage.getItem(mockAuthSessionStorageKey)
}

async function requestJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  if (typeof window !== 'undefined') {
    const { ensureMockWorker } = await import('#/shared/api/mock/browser')
    await ensureMockWorker()
  }

  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(getSessionId() ? { [mockSessionHeader]: getSessionId() as string } : {}),
      ...init?.headers,
    },
  })

  const data = (await response.json()) as TResponse | ServiceError
  if (!response.ok) {
    throw data
  }

  return data as TResponse
}

export async function getOwnerServices() {
  const result = await requestJson<ServicesResponse>('/services?mine=true')
  return result.services
}

export async function createService(payload: ServicePayload) {
  const result = await requestJson<ServiceResponse>('/services', {
    body: JSON.stringify(payload),
    method: 'POST',
  })

  return result.service
}

export async function updateService(serviceId: string, payload: ServicePayload) {
  const result = await requestJson<ServiceResponse>(`/services/${serviceId}`, {
    body: JSON.stringify(payload),
    method: 'PATCH',
  })

  return result.service
}

export async function deleteService(serviceId: string) {
  await requestJson<{ ok: true }>(`/services/${serviceId}`, {
    method: 'DELETE',
  })
}
