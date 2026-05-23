import { mockAuthSessionStorageKey, mockSessionHeader } from '#/shared/api/mock/constants'

import type { Reservation, ReservationCreatePayload, ReservationError } from '#/entities/reservation'
import type { ServiceItem } from '#/entities/service'
import type { PublicUser } from '#/features/auth'

import type { CalendarResponse } from '../model/booking.types'

export type BookingOwner = Extract<PublicUser, { type: 'owner' }>

export type BookingContextResponse = {
  service: ServiceItem
  owner: BookingOwner
}

type ReservationSuccess = {
  reservation: Reservation
}

type CalendarParams = {
  month: number
  serviceId: string
  ownerId?: string
  year?: number
}

function getSessionId() {
  if (typeof localStorage === 'undefined') {
    return null
  }

  return localStorage.getItem(mockAuthSessionStorageKey)
}

async function requestJson<TResponse>(path: string, init?: RequestInit): Promise<TResponse> {
  if (typeof window !== 'undefined') {
    const { ensureMockWorker } = await import('#/shared/api/mock/browser')
    await ensureMockWorker()
  }

  const sessionId = getSessionId()

  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(sessionId ? { [mockSessionHeader]: sessionId } : {}),
      ...init?.headers,
    },
  })

  const data = (await response.json()) as TResponse | ReservationError
  if (!response.ok) {
    throw data
  }

  return data as TResponse
}

export async function fetchBookingContext(serviceId: string) {
  return requestJson<BookingContextResponse>(`/booking/context/${serviceId}`)
}

export async function fetchCalendar({ month, ownerId, serviceId, year }: CalendarParams) {
  const params = new URLSearchParams({ service_id: serviceId })
  if (ownerId) {
    params.set('owner_id', ownerId)
  }
  if (year) {
    params.set('year', String(year))
  }

  return requestJson<CalendarResponse>(`/calendar/${month}?${params.toString()}`)
}

export async function createReservation(payload: ReservationCreatePayload) {
  const result = await requestJson<ReservationSuccess>('/reservations', {
    body: JSON.stringify(payload),
    method: 'POST',
  })

  return result.reservation
}
