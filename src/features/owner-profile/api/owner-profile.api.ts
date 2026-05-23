import { mockAuthSessionStorageKey, mockSessionHeader } from '#/shared/api/mock/constants'

import type { OwnerProfileError, OwnerProfileResponse, OwnerProfileUpdatePayload } from '../model/owner-profile.types'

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

  const data = (await response.json()) as TResponse | OwnerProfileError
  if (!response.ok) {
    throw data
  }

  return data as TResponse
}

export async function getOwnerProfile(ownerId: string) {
  return requestJson<OwnerProfileResponse>(`/owners/${ownerId}`)
}

export async function updateOwnerProfile(ownerId: string, payload: OwnerProfileUpdatePayload) {
  return requestJson<OwnerProfileResponse>(`/owners/${ownerId}/profile`, {
    body: JSON.stringify(payload),
    method: 'PATCH',
  })
}
