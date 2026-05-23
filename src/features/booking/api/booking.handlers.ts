import { delay, http, HttpResponse } from 'msw'

import { authFixtures } from '#/features/auth/model/auth.fixtures'
import type { MockUserRecord } from '#/features/auth/model/auth.fixtures'
import { reservationCreatePayloadSchema, reservationFixtures } from '#/entities/reservation'
import type { Reservation, ReservationError } from '#/entities/reservation'
import { serviceFixtures } from '#/entities/service'
import type { ServiceItem } from '#/entities/service'
import {
  mockReservationsStorageKey,
  mockServicesStorageKey,
  mockSessionHeader,
  mockSessionsStorageKey,
  mockUsersStorageKey,
} from '#/shared/api/mock/constants'
import { readMockJson, writeMockJson } from '#/shared/api/mock/storage'

import { buildAvailability, computeEndTime, resolveCalendarYear } from '../lib/availability'
import {
  calendarMonthSchema,
  calendarQuerySchema,
} from '../model/booking.schemas'

type SessionRecord = Record<string, string>

function getUsers() {
  return readMockJson<MockUserRecord[]>(mockUsersStorageKey, authFixtures)
}

function getSessions() {
  return readMockJson<SessionRecord>(mockSessionsStorageKey, {})
}

function getServices() {
  return readMockJson<ServiceItem[]>(mockServicesStorageKey, serviceFixtures)
}

function getReservations() {
  return readMockJson<Reservation[]>(mockReservationsStorageKey, reservationFixtures)
}

function setReservations(reservations: Reservation[]) {
  writeMockJson(mockReservationsStorageKey, reservations)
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

function bookingError(
  message: string,
  status = 400,
  options?: { code?: string; fieldErrors?: ReservationError['fieldErrors'] },
) {
  return HttpResponse.json<ReservationError>(
    { code: options?.code, fieldErrors: options?.fieldErrors, message },
    { status },
  )
}

function validationFieldErrors(error: { issues: Array<{ path: Array<PropertyKey>; message: string }> }) {
  return Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]))
}

type PublicOwner = {
  address: string
  city: string
  company_name: string
  first_name: string
  id: string
  last_name: string
  photo_url?: string
  type: 'owner'
  working_days: MockUserRecord['working_days']
  working_hours_range: string
}

function publicOwner(user: MockUserRecord): PublicOwner | null {
  if (user.type !== 'owner') {
    return null
  }

  return {
    address: user.address,
    city: user.city,
    company_name: user.company_name,
    first_name: user.first_name,
    id: user.id,
    last_name: user.last_name,
    photo_url: user.photo_url,
    type: 'owner',
    working_days: user.working_days,
    working_hours_range: user.working_hours_range,
  }
}

export const bookingHandlers = [
  http.get('/booking/context/:serviceId', async ({ params }) => {
    await delay(180)

    const serviceId = String(params.serviceId)
    const services = getServices()
    const service = services.find((candidate) => candidate.id === serviceId)

    if (!service) {
      return bookingError('Nie znaleziono tej usługi.', 404, { code: 'service_not_found' })
    }

    const users = getUsers()
    const ownerRecord = users.find((candidate) => candidate.id === service.user_id)
    const owner = ownerRecord ? publicOwner(ownerRecord) : null

    if (!owner) {
      return bookingError('Nie znaleziono właściciela usługi.', 404, { code: 'owner_not_found' })
    }

    return HttpResponse.json({ owner, service })
  }),

  http.get('/calendar/:month_number', async ({ params, request }) => {
    await delay(250)

    const monthParse = calendarMonthSchema.safeParse(params.month_number)
    if (!monthParse.success) {
      return bookingError('Wybierz miesiąc od 1 do 12.', 400, {
        code: 'invalid_month',
      })
    }

    const url = new URL(request.url)
    const queryParse = calendarQuerySchema.safeParse({
      owner_id: url.searchParams.get('owner_id') ?? undefined,
      service_id: url.searchParams.get('service_id') ?? undefined,
      year: url.searchParams.get('year') ?? undefined,
    })

    if (!queryParse.success) {
      return bookingError('Brakuje danych usługi.', 400, {
        code: 'invalid_query',
        fieldErrors: validationFieldErrors(queryParse.error),
      })
    }

    const services = getServices()
    const service = services.find((candidate) => candidate.id === queryParse.data.service_id)

    if (!service) {
      return bookingError('Nie znaleziono tej usługi.', 404, { code: 'service_not_found' })
    }

    const requestedOwnerId = queryParse.data.owner_id
    if (requestedOwnerId && requestedOwnerId !== service.user_id) {
      return bookingError('Niepoprawny właściciel dla tej usługi.', 400, { code: 'owner_mismatch' })
    }

    const users = getUsers()
    const owner = users.find((candidate) => candidate.id === service.user_id)
    if (!owner || owner.type !== 'owner') {
      return bookingError('Nie znaleziono właściciela usługi.', 404, { code: 'owner_not_found' })
    }

    const month = monthParse.data
    const year = queryParse.data.year ?? resolveCalendarYear(month)
    const reservations = getReservations()

    const entries = buildAvailability({
      month,
      ownerId: owner.id,
      reservations,
      serviceDurationMinutes: service.time_span * 30,
      serviceId: service.id,
      workingDays: owner.working_days,
      workingHoursRange: owner.working_hours_range,
      year,
    })

    return HttpResponse.json({
      entries,
      month,
      year,
    })
  }),

  http.post('/reservations', async ({ request }) => {
    await delay(300)

    const user = currentUser(request)
    if (!user) {
      return bookingError('Zaloguj się, aby zarezerwować termin.', 401, { code: 'unauthenticated' })
    }

    if (user.type !== 'normal') {
      return bookingError('Tylko konto klienta może zarezerwować termin.', 403, { code: 'forbidden_role' })
    }

    const payload = reservationCreatePayloadSchema.safeParse(await request.json())
    if (!payload.success) {
      return bookingError('Popraw oznaczone pola.', 400, {
        code: 'invalid_payload',
        fieldErrors: validationFieldErrors(payload.error),
      })
    }

    const services = getServices()
    const service = services.find((candidate) => candidate.id === payload.data.service_id)
    if (!service) {
      return bookingError('Nie znaleziono tej usługi.', 404, { code: 'service_not_found' })
    }

    const users = getUsers()
    const owner = users.find((candidate) => candidate.id === service.user_id)
    if (!owner || owner.type !== 'owner') {
      return bookingError('Nie znaleziono właściciela usługi.', 404, { code: 'owner_not_found' })
    }

    const [year, month] = payload.data.date.split('-').map(Number)
    if (!year || !month) {
      return bookingError('Nieprawidłowa data.', 400, { code: 'invalid_date' })
    }

    const reservations = getReservations()
    const availability = buildAvailability({
      month,
      ownerId: owner.id,
      reservations,
      serviceDurationMinutes: service.time_span * 30,
      serviceId: service.id,
      workingDays: owner.working_days,
      workingHoursRange: owner.working_hours_range,
      year,
    })

    const slotExists = availability.some(
      (entry) => entry.date === payload.data.date && entry.start_time === payload.data.start_time,
    )

    if (!slotExists) {
      return bookingError('Ten termin jest już zajęty. Wybierz inny.', 409, { code: 'slot_unavailable' })
    }

    const durationMinutes = service.time_span * 30
    const reservation: Reservation = {
      created_at: new Date().toISOString(),
      date: payload.data.date,
      end_time: computeEndTime(payload.data.start_time, durationMinutes),
      id: `reservation-${crypto.randomUUID()}`,
      owner_id: owner.id,
      service_id: service.id,
      start_time: payload.data.start_time,
      status: 'to-accept',
      user_id: user.id,
    }

    setReservations([reservation, ...reservations])

    setServices(
      services.map((candidate) =>
        candidate.id === service.id
          ? { ...candidate, future_reservations_count: candidate.future_reservations_count + 1 }
          : candidate,
      ),
    )

    return HttpResponse.json({ reservation }, { status: 201 })
  }),
]
