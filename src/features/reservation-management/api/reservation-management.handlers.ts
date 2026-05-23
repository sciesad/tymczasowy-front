import { delay, http, HttpResponse } from 'msw'

import { authFixtures } from '#/features/auth/model/auth.fixtures'
import type { MockUserRecord } from '#/features/auth/model/auth.fixtures'
import { isUpcomingReservation, reservationFixtures, reservationUpdatePayloadSchema } from '#/entities/reservation'
import type { Reservation, ReservationError, ReservationListItem } from '#/entities/reservation'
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

function reservationError(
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

function toListItem(reservation: Reservation, users: MockUserRecord[], services: ServiceItem[]): ReservationListItem {
  const service = services.find((candidate) => candidate.id === reservation.service_id) ?? null
  const ownerRecord = users.find((candidate) => candidate.id === reservation.owner_id) ?? null
  const customerRecord = users.find((candidate) => candidate.id === reservation.user_id) ?? null

  return {
    customer: customerRecord
      ? {
          email: customerRecord.email,
          first_name: customerRecord.first_name,
          id: customerRecord.id,
          last_name: customerRecord.last_name,
        }
      : null,
    owner:
      ownerRecord && ownerRecord.type === 'owner'
        ? {
            city: ownerRecord.city,
            company_name: ownerRecord.company_name,
            first_name: ownerRecord.first_name,
            id: ownerRecord.id,
            last_name: ownerRecord.last_name,
          }
        : null,
    reservation,
    service: service
      ? {
          category: service.category,
          id: service.id,
          price: service.price,
          time_span: service.time_span,
          title: service.title,
        }
      : null,
  }
}

function sortListItems(items: ReservationListItem[]) {
  return [...items].sort((a, b) => {
    const upcomingA = isUpcomingReservation(a.reservation)
    const upcomingB = isUpcomingReservation(b.reservation)
    if (upcomingA !== upcomingB) {
      return upcomingA ? -1 : 1
    }

    const dateCompare = a.reservation.date.localeCompare(b.reservation.date)
    if (dateCompare !== 0) {
      return upcomingA ? dateCompare : -dateCompare
    }

    return a.reservation.start_time.localeCompare(b.reservation.start_time)
  })
}

function decrementFutureReservationCount(serviceId: string) {
  const services = getServices()
  setServices(
    services.map((service) =>
      service.id === serviceId
        ? { ...service, future_reservations_count: Math.max(0, service.future_reservations_count - 1) }
        : service,
    ),
  )
}

export const reservationManagementHandlers = [
  http.get('/reservations', async ({ request }) => {
    await delay(250)

    const user = currentUser(request)
    if (!user) {
      return reservationError('Zaloguj się, aby zobaczyć rezerwacje.', 401, { code: 'unauthenticated' })
    }

    const reservations = getReservations()
    const users = getUsers()
    const services = getServices()

    let filtered = reservations
    if (user.type === 'normal') {
      filtered = reservations.filter((reservation) => reservation.user_id === user.id)
    } else {
      filtered = reservations.filter((reservation) => reservation.owner_id === user.id)
    }

    const items = sortListItems(filtered.map((reservation) => toListItem(reservation, users, services)))
    return HttpResponse.json({ items })
  }),

  http.patch('/reservations/:reservationId', async ({ params, request }) => {
    await delay(300)

    const user = currentUser(request)
    if (!user) {
      return reservationError('Zaloguj się, aby zaktualizować rezerwację.', 401, { code: 'unauthenticated' })
    }

    const reservationId = String(params.reservationId)
    const reservations = getReservations()
    const reservation = reservations.find((candidate) => candidate.id === reservationId)

    if (!reservation) {
      return reservationError('Nie znaleziono tej rezerwacji.', 404, { code: 'reservation_not_found' })
    }

    const payload = reservationUpdatePayloadSchema.safeParse(await request.json())
    if (!payload.success) {
      return reservationError('Popraw oznaczone pola.', 400, {
        code: 'invalid_payload',
        fieldErrors: validationFieldErrors(payload.error),
      })
    }

    if (!payload.data.status) {
      return reservationError('Brak danych do aktualizacji.', 400, { code: 'invalid_payload' })
    }

    if (user.type !== 'owner') {
      return reservationError('Tylko właściciel może zmieniać status rezerwacji.', 403, { code: 'forbidden_role' })
    }

    if (reservation.owner_id !== user.id) {
      return reservationError('Nie możesz zarządzać rezerwacją innej firmy.', 403, { code: 'forbidden_owner' })
    }

    const nextStatus = payload.data.status

    if (nextStatus === 'accepted' && reservation.status !== 'to-accept') {
      return reservationError('Tę rezerwację można zaakceptować tylko ze statusu „Do akceptacji”.', 409, {
        code: 'invalid_transition',
      })
    }

    if (nextStatus === 'done' && reservation.status !== 'accepted') {
      return reservationError('Tę rezerwację można zakończyć tylko po akceptacji.', 409, {
        code: 'invalid_transition',
      })
    }

    if (nextStatus === reservation.status) {
      return reservationError('Rezerwacja ma już ten status.', 409, { code: 'invalid_transition' })
    }

    const updatedReservation: Reservation = {
      ...reservation,
      status: nextStatus,
    }

    setReservations(reservations.map((candidate) => (candidate.id === reservationId ? updatedReservation : candidate)))

    if (nextStatus === 'done' && isUpcomingReservation(reservation)) {
      decrementFutureReservationCount(reservation.service_id)
    }

    const users = getUsers()
    const services = getServices()
    return HttpResponse.json({ item: toListItem(updatedReservation, users, services) })
  }),

  http.delete('/reservations/:reservationId', async ({ params, request }) => {
    await delay(300)

    const user = currentUser(request)
    if (!user) {
      return reservationError('Zaloguj się, aby anulować rezerwację.', 401, { code: 'unauthenticated' })
    }

    if (user.type !== 'normal') {
      return reservationError('Tylko klient może anulować własną rezerwację.', 403, { code: 'forbidden_role' })
    }

    const reservationId = String(params.reservationId)
    const reservations = getReservations()
    const reservation = reservations.find((candidate) => candidate.id === reservationId)

    if (!reservation) {
      return reservationError('Nie znaleziono tej rezerwacji.', 404, { code: 'reservation_not_found' })
    }

    if (reservation.user_id !== user.id) {
      return reservationError('Nie możesz anulować rezerwacji innego użytkownika.', 403, { code: 'forbidden_user' })
    }

    if (reservation.status === 'done') {
      return reservationError('Nie można anulować zakończonej wizyty.', 409, { code: 'reservation_done' })
    }

    if (!isUpcomingReservation(reservation)) {
      return reservationError('Nie można anulować wizyty z przeszłości.', 409, { code: 'reservation_past' })
    }

    setReservations(reservations.filter((candidate) => candidate.id !== reservationId))
    decrementFutureReservationCount(reservation.service_id)

    return HttpResponse.json({ ok: true })
  }),
]
