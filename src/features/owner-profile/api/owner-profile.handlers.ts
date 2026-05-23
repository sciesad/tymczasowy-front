import { delay, http, HttpResponse } from 'msw'

import { authFixtures } from '#/features/auth/model/auth.fixtures'
import type { MockUserRecord } from '#/features/auth/model/auth.fixtures'
import { serviceFixtures } from '#/entities/service'
import type { ServiceItem } from '#/entities/service'
import { opinionFixtures } from '#/features/provider-search/model/provider-search.fixtures'
import type { OpinionSummary } from '#/features/provider-search/model/provider-search.types'
import {
  mockServicesStorageKey,
  mockSessionHeader,
  mockSessionsStorageKey,
  mockUsersStorageKey,
} from '#/shared/api/mock/constants'
import { readMockJson, writeMockJson } from '#/shared/api/mock/storage'

import { ownerProfileUpdateSchema } from '../model/owner-profile.schemas'
import type { OwnerProfileError, OwnerProfileResponse } from '../model/owner-profile.types'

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

function getServices() {
  return readMockJson<ServiceItem[]>(mockServicesStorageKey, serviceFixtures)
}

function currentUser(request: Request) {
  const sessionId = request.headers.get(mockSessionHeader)
  if (!sessionId) {
    return null
  }

  const sessions = getSessions()
  const users = getUsers()

  return users.find((user) => user.id === sessions[sessionId]) ?? null
}

function profileError(message: string, status = 400, fieldErrors?: OwnerProfileError['fieldErrors']) {
  return HttpResponse.json<OwnerProfileError>({ message, fieldErrors }, { status })
}

function validationFieldErrors(error: { issues: Array<{ path: Array<PropertyKey>; message: string }> }) {
  return Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]))
}

function requireOwner(request: Request) {
  const user = currentUser(request)

  if (!user) {
    return { error: profileError('Zaloguj się jako właściciel, aby edytować profil firmy.', 401), user: null }
  }

  if (user.type !== 'owner') {
    return { error: profileError('Edycja profilu jest dostępna tylko dla właściciela firmy.', 403), user: null }
  }

  return { error: null, user }
}

function opinionSummary(ownerId: string): OpinionSummary {
  const ratings = opinionFixtures.filter((opinion) => opinion.owner_id === ownerId).map((opinion) => opinion.rating)

  if (ratings.length === 0) {
    return {
      average_rate: null,
      count: 0,
    }
  }

  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length

  return {
    average_rate: Math.round(average * 10) / 10,
    count: ratings.length,
  }
}

function serviceSummary(service: ServiceItem) {
  return {
    category: service.category,
    description: service.description,
    id: service.id,
    price: service.price,
    time_span: service.time_span,
    title: service.title,
  }
}

function toProfileResponse(owner: MockUserRecord): OwnerProfileResponse {
  const services = getServices().filter((service) => service.user_id === owner.id)

  return {
    opinion_summary: opinionSummary(owner.id),
    owner: {
      address: owner.address,
      city: owner.city,
      company_name: owner.company_name,
      description: owner.description,
      first_name: owner.first_name,
      id: owner.id,
      last_name: owner.last_name,
      photo_url: owner.photo_url,
      working_days: owner.working_days,
      working_hours_range: owner.working_hours_range,
    },
    services: services.map(serviceSummary),
  }
}

export const ownerProfileHandlers = [
  http.get('/owners/:ownerId', async ({ params }) => {
    await delay(280)

    const ownerId = String(params.ownerId)
    const owner = getUsers().find((user) => user.id === ownerId && user.type === 'owner')

    if (!owner) {
      return profileError('Nie znaleziono profilu tego salonu.', 404)
    }

    return HttpResponse.json(toProfileResponse(owner))
  }),

  http.patch('/owners/:ownerId/profile', async ({ params, request }) => {
    await delay(360)

    const { error, user } = requireOwner(request)
    if (error) {
      return error
    }

    const ownerId = String(params.ownerId)
    if (user.id !== ownerId) {
      return profileError('Możesz edytować tylko własny profil firmy.', 403)
    }

    const payload = ownerProfileUpdateSchema.safeParse(await request.json())
    if (!payload.success) {
      return profileError('Popraw oznaczone pola.', 400, validationFieldErrors(payload.error))
    }

    const users = getUsers()
    const ownerIndex = users.findIndex((candidate) => candidate.id === ownerId && candidate.type === 'owner')

    if (ownerIndex === -1) {
      return profileError('Nie znaleziono profilu tego salonu.', 404)
    }

    const currentOwner = users[ownerIndex]
    if (currentOwner.type !== 'owner') {
      return profileError('Nie znaleziono profilu tego salonu.', 404)
    }

    const updatedOwner: MockUserRecord = {
      ...currentOwner,
      ...payload.data,
    }

    const nextUsers = users.map((candidate, index) => (index === ownerIndex ? updatedOwner : candidate))
    setUsers(nextUsers)

    return HttpResponse.json(toProfileResponse(updatedOwner))
  }),
]
