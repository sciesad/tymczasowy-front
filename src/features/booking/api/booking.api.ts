import { getApiBaseUrl } from '#/shared/api/base-url'
import { authSessionStorageKey, sessionHeader } from '#/shared/api/session'

import type {
  Reservation,
  ReservationCreatePayload,
  ReservationError,
} from '#/entities/reservation'
import type { ServiceItem } from '#/entities/service'
import type { PublicUser } from '#/features/auth'

import type {
  AvailabilityEntry,
  CalendarResponse,
} from '../model/booking.types'

export type BookingOwner = Extract<PublicUser, { type: 'owner' }>

export type BookingContextResponse = {
  service: ServiceItem
  owner: BookingOwner
}

type BackendId = number | string

type BackendServiceItem = Omit<
  ServiceItem,
  'future_reservations_count' | 'id' | 'user_id'
> & {
  future_reservations_count: number
  id: BackendId
  user_id: BackendId
}

type BackendBookingOwner = Omit<
  BookingOwner,
  'description' | 'id' | 'photo_url'
> & {
  description?: string | null
  id: BackendId
  photo_url?: string | null
}

type BackendBookingContextResponse = {
  service: BackendServiceItem
  owner: BackendBookingOwner
}

type BackendAvailabilityEntry = Omit<
  AvailabilityEntry,
  'owner_id' | 'service_id'
> & {
  owner_id: BackendId
  service_id: BackendId
}

type BackendCalendarResponse = Omit<CalendarResponse, 'entries'> & {
  entries: BackendAvailabilityEntry[]
}

type BackendReservation = Omit<
  Reservation,
  'id' | 'owner_id' | 'service_id' | 'user_id'
> & {
  id: BackendId
  owner_id: BackendId
  service_id: BackendId
  user_id: BackendId
}

type BackendReservationSuccess = {
  reservation: BackendReservation
}

type CalendarParams = {
  month: number
  serviceId: string
  ownerId?: string
  year?: number
}

const apiBaseUrl = getApiBaseUrl()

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

  const data = (await response.json()) as TResponse | ReservationError
  if (!response.ok) {
    throw normalizeBookingError(data, response.status)
  }

  return data as TResponse
}

function normalizeBookingError(
  error: unknown,
  status: number,
): ReservationError {
  if (error && typeof error === 'object') {
    if ('fieldErrors' in error || 'message' in error) {
      return error as ReservationError
    }
  }

  const detail =
    error &&
    typeof error === 'object' &&
    'detail' in error &&
    typeof error.detail === 'string'
      ? error.detail
      : undefined

  const code = detail && /^[a-z_]+$/u.test(detail) ? detail : undefined

  if (status === 401) {
    return {
      code: code ?? 'unauthenticated',
      message: 'Zaloguj się, aby zarezerwować termin.',
    }
  }

  if (status === 403) {
    return {
      code: code ?? 'forbidden_role',
      message: 'Tylko konto klienta może zarezerwować termin.',
    }
  }

  if (status === 404) {
    return {
      code,
      message:
        code === 'owner_not_found'
          ? 'Nie znaleziono właściciela usługi.'
          : 'Nie znaleziono tej usługi.',
    }
  }

  if (status === 409) {
    return {
      code: code ?? 'slot_unavailable',
      message: 'Ten termin jest już zajęty. Wybierz inny.',
    }
  }

  if (status === 400) {
    return { code, message: 'Popraw dane rezerwacji.' }
  }

  if (detail) {
    return { code, message: detail }
  }

  return { message: 'Nie udało się wykonać operacji.' }
}

function normalizeService(service: BackendServiceItem): ServiceItem {
  return {
    ...service,
    id: String(service.id),
    user_id: String(service.user_id),
  }
}

function normalizeOwner(owner: BackendBookingOwner): BookingOwner {
  return {
    ...owner,
    description: owner.description ?? undefined,
    id: String(owner.id),
    photo_url: owner.photo_url ?? undefined,
  }
}

function normalizeAvailabilityEntry(
  entry: BackendAvailabilityEntry,
): AvailabilityEntry {
  return {
    ...entry,
    owner_id: String(entry.owner_id),
    service_id: String(entry.service_id),
  }
}

function normalizeReservation(reservation: BackendReservation): Reservation {
  return {
    ...reservation,
    id: String(reservation.id),
    owner_id: String(reservation.owner_id),
    service_id: String(reservation.service_id),
    user_id: String(reservation.user_id),
  }
}

export async function fetchBookingContext(serviceId: string) {
  const result = await requestJson<BackendBookingContextResponse>(
    `/booking/context/${serviceId}`,
  )

  return {
    owner: normalizeOwner(result.owner),
    service: normalizeService(result.service),
  }
}

export async function fetchCalendar({
  month,
  ownerId,
  serviceId,
  year,
}: CalendarParams) {
  const params = new URLSearchParams({ service_id: serviceId })
  if (ownerId) {
    params.set('owner_id', ownerId)
  }
  if (year) {
    params.set('year', String(year))
  }

  const result = await requestJson<BackendCalendarResponse>(
    `/calendar/${month}?${params.toString()}`,
  )

  return {
    ...result,
    entries: result.entries.map(normalizeAvailabilityEntry),
  }
}

export async function createReservation(payload: ReservationCreatePayload) {
  const result = await requestJson<BackendReservationSuccess>('/reservations', {
    body: JSON.stringify(payload),
    method: 'POST',
  })

  return normalizeReservation(result.reservation)
}
