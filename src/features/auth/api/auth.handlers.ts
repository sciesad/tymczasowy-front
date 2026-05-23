import { delay, http, HttpResponse } from 'msw'

import { mockSessionHeader, mockSessionsStorageKey, mockUsersStorageKey } from '#/shared/api/mock/constants'
import { readMockJson, writeMockJson } from '#/shared/api/mock/storage'

import type { MockUserRecord } from '../model/auth.fixtures'
import { authFixtures } from '../model/auth.fixtures'
import { loginSchema, registerSchema } from '../model/auth.schemas'
import type { AuthError, PublicUser } from '../model/auth.types'

type SessionRecord = Record<string, string>

function getUsers() {
  return readMockJson<MockUserRecord[]>(mockUsersStorageKey, authFixtures)
}

function setUsers(users: MockUserRecord[]) {
  writeMockJson(mockUsersStorageKey, users)
}

function getSessions() {
  return readMockJson<SessionRecord>(mockSessionsStorageKey, {})
}

function setSessions(sessions: SessionRecord) {
  writeMockJson(mockSessionsStorageKey, sessions)
}

function publicUser(user: MockUserRecord): PublicUser {
  if (user.type === 'owner') {
    return {
      address: user.address,
      city: user.city,
      company_name: user.company_name,
      description: user.description,
      email: user.email,
      first_name: user.first_name,
      id: user.id,
      last_name: user.last_name,
      photo_url: user.photo_url,
      type: user.type,
      working_days: user.working_days,
      working_hours_range: user.working_hours_range,
    }
  }

  return {
    description: user.description,
    email: user.email,
    first_name: user.first_name,
    id: user.id,
    last_name: user.last_name,
    photo_url: user.photo_url,
    type: user.type,
  }
}

function authError(message: string, status = 400, fieldErrors?: AuthError['fieldErrors']) {
  return HttpResponse.json<AuthError>({ message, fieldErrors }, { status })
}

function validationFieldErrors(error: { issues: Array<{ path: Array<PropertyKey>; message: string }> }) {
  return Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]))
}

export const authHandlers = [
  http.post('/auth/register', async ({ request }) => {
    await delay(350)

    const payload = registerSchema.safeParse(await request.json())
    if (!payload.success) {
      return authError('Popraw oznaczone pola.', 400, validationFieldErrors(payload.error))
    }

    const users = getUsers()
    const normalizedEmail = payload.data.email.toLowerCase()
    const emailExists = users.some((user) => user.email.toLowerCase() === normalizedEmail)

    if (emailExists) {
      return authError('Ten adres e-mail jest już zajęty.', 409, {
        email: 'Ten adres e-mail jest już zajęty.',
      })
    }

    const user: MockUserRecord = {
      ...payload.data,
      id: `user-${crypto.randomUUID()}`,
      email: normalizedEmail,
      description: payload.data.type === 'owner' ? 'Nowe konto właściciela.' : 'Nowe konto użytkownika.',
    }

    const sessionId = crypto.randomUUID()
    const sessions = getSessions()

    setUsers([...users, user])
    setSessions({ ...sessions, [sessionId]: user.id })

    return HttpResponse.json({ sessionId, user: publicUser(user) }, { status: 201 })
  }),

  http.post('/auth/login', async ({ request }) => {
    await delay(250)

    const payload = loginSchema.safeParse(await request.json())
    if (!payload.success) {
      return authError('Popraw oznaczone pola.', 400, validationFieldErrors(payload.error))
    }

    const users = getUsers()
    const user = users.find(
      (candidate) =>
        candidate.email.toLowerCase() === payload.data.email.toLowerCase() && candidate.password === payload.data.password,
    )

    if (!user) {
      return authError('Nie udało się zalogować. Sprawdź e-mail i hasło.', 401)
    }

    const sessionId = crypto.randomUUID()
    const sessions = getSessions()

    setSessions({ ...sessions, [sessionId]: user.id })

    return HttpResponse.json({ sessionId, user: publicUser(user) })
  }),

  http.post('/auth/logout', async ({ request }) => {
    await delay(150)

    const sessionId = request.headers.get(mockSessionHeader)
    if (sessionId) {
      const sessions = getSessions()
      delete sessions[sessionId]
      setSessions(sessions)
    }

    return HttpResponse.json({ ok: true })
  }),

  http.get('/auth/me', async ({ request }) => {
    await delay(150)

    const sessionId = request.headers.get(mockSessionHeader)
    if (!sessionId) {
      return HttpResponse.json({ user: null })
    }

    const sessions = getSessions()
    const users = getUsers()
    const user = users.find((candidate) => candidate.id === sessions[sessionId])

    if (!user) {
      return HttpResponse.json({ user: null }, { status: 401 })
    }

    return HttpResponse.json({ user: publicUser(user) })
  }),
]
