import { delay, http, HttpResponse } from 'msw'

import { authFixtures } from '#/features/auth/model/auth.fixtures'
import type { MockUserRecord } from '#/features/auth/model/auth.fixtures'
import {
  mockServicesStorageKey,
  mockSessionHeader,
  mockSessionsStorageKey,
  mockUsersStorageKey,
} from '#/shared/api/mock/constants'
import { readMockJson, writeMockJson } from '#/shared/api/mock/storage'

import { serviceManagementFixtures } from '../model/service-management.fixtures'
import { servicePayloadSchema } from '../model/service-management.schemas'
import type { ServiceError, ServiceItem } from '../model/service-management.types'

type SessionRecord = Record<string, string>

function getUsers() {
  return readMockJson<MockUserRecord[]>(mockUsersStorageKey, authFixtures)
}

function getSessions() {
  return readMockJson<SessionRecord>(mockSessionsStorageKey, {})
}

function getServices() {
  return readMockJson<ServiceItem[]>(mockServicesStorageKey, serviceManagementFixtures)
}

function setServices(services: ServiceItem[]) {
  writeMockJson(mockServicesStorageKey, services)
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

function serviceError(message: string, status = 400, fieldErrors?: ServiceError['fieldErrors']) {
  return HttpResponse.json<ServiceError>({ message, fieldErrors }, { status })
}

function validationFieldErrors(error: { issues: Array<{ path: Array<PropertyKey>; message: string }> }) {
  return Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]))
}

function requireOwner(request: Request) {
  const user = currentUser(request)

  if (!user) {
    return { error: serviceError('Zaloguj się jako właściciel, aby zarządzać usługami.', 401), user: null }
  }

  if (user.type !== 'owner') {
    return { error: serviceError('To miejsce jest dostępne tylko dla właściciela firmy.', 403), user: null }
  }

  return { error: null, user }
}

export const serviceManagementHandlers = [
  http.get('/services', async ({ request }) => {
    await delay(250)

    const url = new URL(request.url)
    const mine = url.searchParams.get('mine') === 'true'
    const ownerId = url.searchParams.get('owner_id')
    const services = getServices()

    if (mine) {
      const { error, user } = requireOwner(request)
      if (error) {
        return error
      }

      return HttpResponse.json({ services: services.filter((service) => service.user_id === user.id) })
    }

    if (ownerId) {
      return HttpResponse.json({ services: services.filter((service) => service.user_id === ownerId) })
    }

    return HttpResponse.json({ services })
  }),

  http.post('/services', async ({ request }) => {
    await delay(350)

    const { error, user } = requireOwner(request)
    if (error) {
      return error
    }

    const payload = servicePayloadSchema.safeParse(await request.json())
    if (!payload.success) {
      return serviceError('Popraw oznaczone pola.', 400, validationFieldErrors(payload.error))
    }

    const service: ServiceItem = {
      ...payload.data,
      future_reservations_count: 0,
      id: `service-${crypto.randomUUID()}`,
      user_id: user.id,
    }

    setServices([service, ...getServices()])

    return HttpResponse.json({ service }, { status: 201 })
  }),

  http.patch('/services/:serviceId', async ({ params, request }) => {
    await delay(350)

    const { error, user } = requireOwner(request)
    if (error) {
      return error
    }

    const serviceId = String(params.serviceId)
    const services = getServices()
    const service = services.find((candidate) => candidate.id === serviceId)

    if (!service) {
      return serviceError('Nie znaleziono tej usługi.', 404)
    }

    if (service.user_id !== user.id) {
      return serviceError('Nie możesz edytować usługi innego właściciela.', 403)
    }

    const payload = servicePayloadSchema.safeParse(await request.json())
    if (!payload.success) {
      return serviceError('Popraw oznaczone pola.', 400, validationFieldErrors(payload.error))
    }

    const updatedService: ServiceItem = {
      ...service,
      ...payload.data,
    }

    setServices(services.map((candidate) => (candidate.id === serviceId ? updatedService : candidate)))

    return HttpResponse.json({ service: updatedService })
  }),

  http.delete('/services/:serviceId', async ({ params, request }) => {
    await delay(300)

    const { error, user } = requireOwner(request)
    if (error) {
      return error
    }

    const serviceId = String(params.serviceId)
    const services = getServices()
    const service = services.find((candidate) => candidate.id === serviceId)

    if (!service) {
      return serviceError('Nie znaleziono tej usługi.', 404)
    }

    if (service.user_id !== user.id) {
      return serviceError('Nie możesz usunąć usługi innego właściciela.', 403)
    }

    if (service.future_reservations_count > 0) {
      return serviceError('Nie można usunąć usługi z przyszłymi rezerwacjami.', 409)
    }

    setServices(services.filter((candidate) => candidate.id !== serviceId))

    return HttpResponse.json({ ok: true })
  }),
]
