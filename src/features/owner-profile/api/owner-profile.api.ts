import { getApiBaseUrl } from '#/shared/api/base-url'
import { authSessionStorageKey, sessionHeader } from '#/shared/api/session'

import type {
  OwnerProfileError,
  OwnerProfilePublicOwner,
  OwnerProfileResponse,
  OwnerProfileUpdatePayload,
} from '../model/owner-profile.types'

const apiBaseUrl = getApiBaseUrl()

type BackendOwnerProfileResponse = Omit<
  OwnerProfileResponse,
  'owner' | 'services'
> & {
  owner: Omit<OwnerProfilePublicOwner, 'description' | 'id' | 'photo_url'> & {
    description?: string | null
    id: number | string
    photo_url?: string | null
  }
  services: Array<
    Omit<OwnerProfileResponse['services'][number], 'id'> & {
      id: number | string
    }
  >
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
  options?: { includeSession?: boolean },
): Promise<TResponse> {
  const url = new URL(path, apiBaseUrl)
  const headers = new Headers(init?.headers)

  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (options?.includeSession) {
    const sessionId = getSessionId()
    if (sessionId) {
      headers.set(sessionHeader, sessionId)
    }
  }

  const response = await fetch(url, {
    ...init,
    headers,
  })

  const data = (await response.json()) as TResponse | OwnerProfileError
  if (!response.ok) {
    throw normalizeOwnerProfileError(data, response.status)
  }

  return data as TResponse
}

function normalizeOwnerProfileError(
  error: unknown,
  status: number,
): OwnerProfileError {
  if (error && typeof error === 'object') {
    if ('fieldErrors' in error || 'message' in error) {
      return error as OwnerProfileError
    }
  }

  if (status === 401) {
    return {
      message: 'Zaloguj się jako właściciel, aby edytować profil firmy.',
    }
  }

  if (status === 403) {
    return { message: 'Możesz edytować tylko własny profil firmy.' }
  }

  if (status === 404) {
    return { message: 'Nie znaleziono profilu tego salonu.' }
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

function normalizeOwnerProfileResponse(
  response: BackendOwnerProfileResponse,
): OwnerProfileResponse {
  return {
    ...response,
    owner: {
      ...response.owner,
      description: response.owner.description ?? undefined,
      id: String(response.owner.id),
      photo_url: response.owner.photo_url ?? undefined,
    },
    services: response.services.map((service) => ({
      ...service,
      id: String(service.id),
    })),
  }
}

export async function getOwnerProfile(ownerId: string) {
  return normalizeOwnerProfileResponse(
    await requestJson<BackendOwnerProfileResponse>(`/owners/${ownerId}`),
  )
}

export async function updateOwnerProfile(
  ownerId: string,
  payload: OwnerProfileUpdatePayload,
) {
  return normalizeOwnerProfileResponse(
    await requestJson<BackendOwnerProfileResponse>(
      `/owners/${ownerId}/profile`,
      {
        body: JSON.stringify(payload),
        method: 'PATCH',
      },
      { includeSession: true },
    ),
  )
}
