import { getApiBaseUrl } from '#/shared/api/base-url'
import { sessionHeader } from '#/shared/api/session'

import { authSessionStorageKey } from '../model/auth.constants'
import type {
  AuthError,
  AuthSuccess,
  LoginPayload,
  PublicUser,
  RegisterPayload,
} from '../model/auth.types'

const apiBaseUrl = getApiBaseUrl()

type OwnerPublicUser = Extract<PublicUser, { type: 'owner' }>

type BackendPublicUser = {
  address?: string | null
  city?: string | null
  company_name?: string | null
  description?: string | null
  email: string
  first_name: string
  id: number | string
  last_name: string
  photo_url?: string | null
  type: PublicUser['type']
  working_days?: OwnerPublicUser['working_days'] | null
  working_hours_range?: string | null
}

type BackendAuthSuccess = Omit<AuthSuccess, 'sessionId' | 'user'> & {
  session_id?: string
  sessionId?: string
  user: BackendPublicUser
}

type BackendCurrentSessionResponse = {
  user: BackendPublicUser | null
}

function getSessionId() {
  if (typeof localStorage === 'undefined') {
    return null
  }

  return localStorage.getItem(authSessionStorageKey)
}

function setSessionId(sessionId: string) {
  localStorage.setItem(authSessionStorageKey, sessionId)
}

function clearSessionId() {
  localStorage.removeItem(authSessionStorageKey)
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

  const data = (await response.json()) as TResponse | AuthError
  if (!response.ok) {
    throw normalizeAuthError(data, response.status)
  }

  return data as TResponse
}

function normalizeAuthError(error: unknown, status: number): AuthError {
  if (error && typeof error === 'object') {
    if ('fieldErrors' in error || 'message' in error) {
      return error as AuthError
    }
  }

  if (status === 401) {
    return { message: 'Nieprawidłowy e-mail albo hasło.' }
  }

  if (status === 409) {
    return {
      fieldErrors: { email: 'Ten adres e-mail jest już zajęty.' },
      message: 'Ten adres e-mail jest już zajęty.',
    }
  }

  return { message: 'Nie udało się wykonać operacji.' }
}

function normalizePublicUser(user: BackendPublicUser): PublicUser {
  const baseUser = {
    description: user.description ?? undefined,
    email: user.email,
    first_name: user.first_name,
    id: String(user.id),
    last_name: user.last_name,
    photo_url: user.photo_url ?? undefined,
  }

  if (user.type === 'owner') {
    return {
      ...baseUser,
      address: user.address ?? '',
      city: user.city ?? '',
      company_name: user.company_name ?? '',
      type: 'owner',
      working_days: user.working_days ?? [],
      working_hours_range: user.working_hours_range ?? '',
    }
  }

  return {
    ...baseUser,
    type: 'normal',
  }
}

function normalizeAuthSuccess(response: BackendAuthSuccess): AuthSuccess {
  return {
    sessionId: response.sessionId ?? response.session_id ?? '',
    user: normalizePublicUser(response.user),
  }
}

export async function login(payload: LoginPayload) {
  const result = normalizeAuthSuccess(
    await requestJson<BackendAuthSuccess>('/auth/login', {
      body: JSON.stringify(payload),
      method: 'POST',
    }),
  )

  setSessionId(result.sessionId)
  return result.user
}

export async function register(payload: RegisterPayload) {
  const result = normalizeAuthSuccess(
    await requestJson<BackendAuthSuccess>('/auth/register', {
      body: JSON.stringify(payload),
      method: 'POST',
    }),
  )

  setSessionId(result.sessionId)
  return result.user
}

export async function logout() {
  await requestJson<{ ok: true }>('/auth/logout', {
    method: 'POST',
  })
  clearSessionId()
}

export async function getCurrentSession() {
  if (!getSessionId()) {
    return null
  }

  try {
    const result = await requestJson<BackendCurrentSessionResponse>('/auth/me')
    return result.user ? normalizePublicUser(result.user) : null
  } catch {
    clearSessionId()
    return null
  }
}
