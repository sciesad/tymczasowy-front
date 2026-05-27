import { getApiBaseUrl } from '#/shared/api/base-url'
import { authSessionStorageKey, sessionHeader } from '#/shared/api/session'

import type {
  OpinionCreatePayload,
  OpinionError,
  OpinionMutationResponse,
  OpinionUpdatePayload,
  OwnerOpinionsResponse,
} from '../model/opinion.types'

const apiBaseUrl = getApiBaseUrl()

type BackendId = number | string

type BackendOpinionAuthor = {
  first_name: string
  id: BackendId
  last_name: string
}

type BackendOpinionListItem = {
  author: BackendOpinionAuthor
  comment: string
  created_at: string
  id: BackendId
  is_own: boolean
  owner_user_id: BackendId
  rate: number
  updated_at?: string | null
}

type BackendViewer = Omit<OwnerOpinionsResponse['viewer'], 'own_opinion_id'> & {
  own_opinion_id?: BackendId | null
}

type BackendOwnerOpinionsResponse = Omit<
  OwnerOpinionsResponse,
  'items' | 'owner_user_id' | 'viewer'
> & {
  items: BackendOpinionListItem[]
  owner_user_id: BackendId
  viewer: BackendViewer
}

type BackendOpinionMutationResponse = Omit<
  OpinionMutationResponse,
  'item' | 'viewer'
> & {
  item?: BackendOpinionListItem
  opinion?: BackendOpinionListItem
  viewer: BackendViewer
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
  const headers = new Headers(init?.headers)

  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const sessionId = getSessionId()
  if (sessionId) {
    headers.set(sessionHeader, sessionId)
  }

  const response = await fetch(url, {
    ...init,
    headers,
  })

  const data = (await response.json()) as TResponse | OpinionError
  if (!response.ok) {
    throw normalizeOpinionError(data, response.status)
  }

  return data as TResponse
}

function normalizeOpinionError(error: unknown, status: number): OpinionError {
  if (error && typeof error === 'object') {
    if ('fieldErrors' in error || 'message' in error) {
      const candidate = error as OpinionError
      if (candidate.message) {
        return candidate
      }
    }
  }

  if (status === 401) {
    return {
      code: 'unauthenticated',
      message: 'Zaloguj się kontem klienta, aby dodać opinię.',
    }
  }

  if (status === 403) {
    return {
      code: 'forbidden',
      message: 'Nie możesz dodać opinii dla tego salonu.',
    }
  }

  if (status === 404) {
    return { code: 'not_found', message: 'Nie znaleziono tej opinii.' }
  }

  if (status === 409) {
    return {
      code: 'already_exists',
      message: 'Masz już opinię dla tego salonu. Możesz ją edytować.',
    }
  }

  return { message: 'Nie udało się wykonać operacji opinii.' }
}

function normalizeOpinionItem(item: BackendOpinionListItem) {
  return {
    ...item,
    author: {
      ...item.author,
      id: String(item.author.id),
    },
    id: String(item.id),
    owner_user_id: String(item.owner_user_id),
    updated_at: item.updated_at ?? undefined,
  }
}

function normalizeViewer(viewer: BackendViewer): OwnerOpinionsResponse['viewer'] {
  return {
    ...viewer,
    own_opinion_id:
      viewer.own_opinion_id == null
        ? undefined
        : String(viewer.own_opinion_id),
  }
}

function normalizeOwnerOpinionsResponse(
  response: BackendOwnerOpinionsResponse,
): OwnerOpinionsResponse {
  return {
    ...response,
    items: response.items.map(normalizeOpinionItem),
    owner_user_id: String(response.owner_user_id),
    viewer: normalizeViewer(response.viewer),
  }
}

function normalizeOpinionMutationResponse(
  response: BackendOpinionMutationResponse,
): OpinionMutationResponse {
  const item = response.item ?? response.opinion
  if (!item) {
    throw { message: 'Nie udało się wykonać operacji opinii.' } satisfies OpinionError
  }

  return {
    summary: response.summary,
    item: normalizeOpinionItem(item),
    viewer: normalizeViewer(response.viewer),
  }
}

export async function getOwnerOpinions(ownerId: string) {
  return normalizeOwnerOpinionsResponse(
    await requestJson<BackendOwnerOpinionsResponse>(
      `/owners/${ownerId}/opinions`,
    ),
  )
}

export async function createOpinion(payload: OpinionCreatePayload) {
  return normalizeOpinionMutationResponse(
    await requestJson<BackendOpinionMutationResponse>('/opinions', {
      body: JSON.stringify(payload),
      method: 'POST',
    }),
  )
}

export async function updateOpinion(
  opinionId: string,
  payload: OpinionUpdatePayload,
) {
  return normalizeOpinionMutationResponse(
    await requestJson<BackendOpinionMutationResponse>(
      `/opinions/${opinionId}`,
      {
        body: JSON.stringify(payload),
        method: 'PATCH',
      },
    ),
  )
}
