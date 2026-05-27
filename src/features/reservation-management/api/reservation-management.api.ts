import { getApiBaseUrl } from '#/shared/api/base-url'
import { authSessionStorageKey, sessionHeader } from '#/shared/api/session'

import { isUpcomingReservation } from '#/entities/reservation'
import type {
  Reservation,
  ReservationError,
  ReservationListItem,
  ReservationUpdatePayload,
} from '#/entities/reservation'

const apiBaseUrl = getApiBaseUrl()

type BackendId = number | string

type BackendReservation = Omit<
  Reservation,
  'id' | 'owner_id' | 'service_id' | 'user_id'
> & {
  id: BackendId
  owner_id: BackendId
  service_id: BackendId
  user_id: BackendId
}

type BackendReservationListItem = Omit<
  ReservationListItem,
  'customer' | 'owner' | 'reservation' | 'service'
> & {
  customer:
    | (Omit<NonNullable<ReservationListItem['customer']>, 'id'> & {
        id: BackendId
      })
    | null
  owner:
    | (Omit<NonNullable<ReservationListItem['owner']>, 'id'> & {
        id: BackendId
      })
    | null
  reservation: BackendReservation
  service:
    | (Omit<NonNullable<ReservationListItem['service']>, 'id'> & {
        id: BackendId
      })
    | null
}

type BackendReservationsResponse = {
  items: BackendReservationListItem[]
}

type BackendReservationItemResponse = {
  item: BackendReservationListItem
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

  const data = (await response.json()) as TResponse | ReservationError
  if (!response.ok) {
    throw normalizeReservationManagementError(data, response.status)
  }

  return data as TResponse
}

function normalizeReservationManagementError(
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
      message: 'Zaloguj się, aby zobaczyć rezerwacje.',
    }
  }

  if (status === 403) {
    return { code, message: 'Nie masz uprawnień do tej operacji.' }
  }

  if (status === 404) {
    return {
      code: code ?? 'reservation_not_found',
      message: 'Nie znaleziono tej rezerwacji.',
    }
  }

  if (status === 409) {
    return {
      code,
      message: 'Nie można wykonać tej operacji dla wybranej rezerwacji.',
    }
  }

  if (status === 400) {
    return { code, message: 'Popraw dane rezerwacji.' }
  }

  return { message: detail ?? 'Nie udało się wykonać operacji.' }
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

function normalizeReservationListItem(
  item: BackendReservationListItem,
): ReservationListItem {
  return {
    ...item,
    customer: item.customer
      ? { ...item.customer, id: String(item.customer.id) }
      : null,
    owner: item.owner ? { ...item.owner, id: String(item.owner.id) } : null,
    reservation: normalizeReservation(item.reservation),
    service: item.service
      ? { ...item.service, id: String(item.service.id) }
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

export async function getReservations() {
  const result = await requestJson<BackendReservationsResponse>('/reservations')
  return sortListItems(result.items.map(normalizeReservationListItem))
}

export async function updateReservationStatus(
  reservationId: string,
  payload: ReservationUpdatePayload,
) {
  const result = await requestJson<BackendReservationItemResponse>(
    `/reservations/${reservationId}`,
    {
      body: JSON.stringify(payload),
      method: 'PATCH',
    },
  )

  return normalizeReservationListItem(result.item)
}

export async function cancelReservation(reservationId: string) {
  await requestJson<{ ok: true }>(`/reservations/${reservationId}`, {
    method: 'DELETE',
  })
}
