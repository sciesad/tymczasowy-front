import { authSessionStorageKey } from '../model/auth.constants'
import type { AuthError, AuthSuccess, LoginPayload, PublicUser, RegisterPayload } from '../model/auth.types'
import { mockSessionHeader } from '#/shared/api/mock/constants'

type CurrentSessionResponse = {
  user: PublicUser | null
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

  const data = (await response.json()) as TResponse | AuthError
  if (!response.ok) {
    throw data
  }

  return data as TResponse
}

export async function login(payload: LoginPayload) {
  const result = await requestJson<AuthSuccess>('/auth/login', {
    body: JSON.stringify(payload),
    method: 'POST',
  })

  setSessionId(result.sessionId)
  return result.user
}

export async function register(payload: RegisterPayload) {
  const result = await requestJson<AuthSuccess>('/auth/register', {
    body: JSON.stringify(payload),
    method: 'POST',
  })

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
    const result = await requestJson<CurrentSessionResponse>('/auth/me')
    return result.user
  } catch {
    clearSessionId()
    return null
  }
}
